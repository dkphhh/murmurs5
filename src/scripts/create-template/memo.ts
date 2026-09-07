import {
	formatDatetimeToCompactText,
	convertDatetimeTextToIsoWithOffset,
	formatDatetimeTofileName,
	formatDatetimeToText
} from '../../lib/utils/datetime-tools.ts';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { loadEnvFile } from 'node:process';
import { parseArgs } from 'node:util';
import { stringify as toYaml, Scalar } from 'yaml';
import { fetchWebArticle, isValidUrl } from '../utils/fetch-web.ts';
import { spawnSync } from 'node:child_process';

type TemplateData = {
	data: string;
	fileName: string;
};

loadEnvFile('.env');

const MURMURS_PATH = process.env.MURMURS_PATH;

if (!MURMURS_PATH) {
	throw new Error('环境变量 MURMURS_PATH 未设置');
}

// ISO 日期必须强制加引号输出：裸的日期标量在 gray-matter 默认引擎（js-yaml v3）下
// 会被解析成 Date 对象，加引号可确保所有解析方都得到字符串，且与笔记库现有文件写法一致。
// 注意：Scalar 的 type 不能通过构造参数设置，必须在构造后赋值
const quotedDate = (s: string) => {
	const scalar = new Scalar(s);
	scalar.type = 'QUOTE_DOUBLE';
	return scalar;
};

function createWritingData(title?: string): TemplateData {
	const dt = new Date();
	const isoString = convertDatetimeTextToIsoWithOffset(formatDatetimeToText(dt));
	const uuidPrefix = formatDatetimeToCompactText(dt);
	const randomString = () => crypto.randomUUID().slice(0, 4);

	const metadata = {
		category: 'writing',
		title: title ?? isoString,
		created: quotedDate(isoString),
		updated: quotedDate(isoString),
		public: true,
		author: 'dkphhh',
		description: null,
		tags: null,
		uuid: `${uuidPrefix}${randomString()}`,
		alias: null
	};

	// YAML.stringify 会自动处理引号和特殊字符转义，避免标题含冒号/引号时破坏 front matter
	const template = `---\n${toYaml(metadata)}---\n\n`;

	return {
		data: template,
		fileName: formatDatetimeTofileName(isoString) + '.md'
	};
}

async function createReadingData(url: string): Promise<TemplateData> {
	const articleData = await fetchWebArticle(url);

	const dt = new Date();
	const isoString = convertDatetimeTextToIsoWithOffset(formatDatetimeToText(dt));
	const uuidPrefix = formatDatetimeToCompactText(dt);
	const randomString = () => crypto.randomUUID().slice(0, 4);

	const publishedDate = new Date(articleData.published);
	const publishedIso = Number.isNaN(publishedDate.getTime())
		? isoString // 解析失败就用保存时间兜底
		: convertDatetimeTextToIsoWithOffset(formatDatetimeToText(publishedDate));

	const metadata = {
		category: 'reading',
		title: articleData.title,
		published: quotedDate(publishedIso),
		saved: quotedDate(isoString),
		public: true,
		author: articleData.author,
		source: {
			url: url,
			title: articleData.title,
			text: articleData.source
		},
		description: articleData.description,
		tags: null,
		uuid: `${uuidPrefix}${randomString()}`,
		alias: articleData.title
	};

	const template = `---\n${toYaml(metadata)}---\n\n${articleData.content}\n`;
	return {
		data: template,
		fileName: formatDatetimeTofileName(isoString) + '.md'
	};
}

async function writeMemoFile(args: TemplateData): Promise<boolean> {
	const { data, fileName } = args;

	const filePath = join(MURMURS_PATH, fileName);

	try {
		// 覆盖写入（如果文件不存在则自动创建，存在则清空重写）
		await writeFile(filePath, data, 'utf-8');
		console.log(`文件${fileName}创建成功`);
		return true;
	} catch (err) {
		console.error(`文件${fileName}创建失败`, err);
		process.exitCode = 1;
		return false;
	}
}

const usage = `用于创建一个 memo 模板，位置参数只有 1 个
如果输入链接，会自动抓取内容并创建一个 reading 格式的文件
如果不是链接，就创建一个 writing 模板文件
创建成功后会自动用编辑器打开文件（优先 $VISUAL / $EDITOR，默认 nvim）
选项：
  -h, --help  显示本帮助`;

function parseCliArgs(): string | undefined {
	const { values, positionals } = parseArgs({
		allowPositionals: true,
		options: {
			help: { type: 'boolean', short: 'h', default: false }
		}
	});
	if (values.help) {
		console.log(usage);
		process.exit(0);
	}
	if (positionals.length > 1) {
		console.error(`参数过多：${positionals.join(' ')}\n${usage}`);
		process.exit(1);
	}
	return positionals[0];
}

function openInEditor(filePath: string): void {
	if (process.stdout.isTTY) {
		const editor = process.env.EDITOR || 'nvim';
		const result = spawnSync(editor, [filePath], { stdio: 'inherit' });
		if (result.error) {
			console.error(`无法启动编辑器 ${editor}：${result.error.message}`);
			process.exitCode = 1;
		} else if (result.status !== 0) {
			console.error(`编辑器异常退出（退出码 ${result.status}）`);
			process.exitCode = 1;
		}
	}
}

async function main() {
	const value = parseCliArgs();
	let templateData: TemplateData;
	if (value && isValidUrl(value)) {
		templateData = await createReadingData(value);
	} else {
		templateData = createWritingData(value);
	}

	const isWritingFileSuccess = await writeMemoFile(templateData);
	if (!isWritingFileSuccess) {
		return;
	}
	const filePath = join(MURMURS_PATH, templateData.fileName);
	openInEditor(filePath);
}

main();
