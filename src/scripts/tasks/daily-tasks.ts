import { readFile, rename } from 'node:fs/promises';
import { writeToMarkdownFile, convertMarkdownToText } from '../utils/markdown-file-tools.ts';
import { createTags } from '../utils/metadata-tools.ts';
import { formatDatetimeTofileName, isThisDateTime } from '../../lib/utils/datetime-tools.ts';
import path from 'path';
import {
	editFrontMatterField,
	splitFrontMatterAndContent
} from '../../lib/content/front-matter.ts';
// -------- 批量添加文章描述 ----------

/**
 * 为文章添加描述字段，如果已存在则跳过。
 * 该函数将 Markdown 内容转换为纯文本，并截取前 60 个字符作为描述，
 * 优先在标点符号处截断，并添加省略号。
 *
 * @param data - 文章的前置元数据对象，类型为 PostFrontMatter。
 * @param content - 文章的 Markdown 内容字符串。
 * @returns 返回更新后的前置元数据对象，如果已存在描述则返回原对象。
 */
async function addDescription(data: PostFrontMatter, content: string) {
	// 如果已经有 description 字段，则跳过
	if (data.description) {
		return data;
	}
	//   截取 description 内容
	const description = await convertMarkdownToText(content).then((text) => {
		// 1. 先截取最多 80 个字符
		const initialSlice = text.slice(0, 80);

		// 2. 找到最后一个标点符号的位置
		// 这里我们定义了中英文常用标点
		const lastPunctuationIndex = Math.max(
			initialSlice.lastIndexOf('。'),
			initialSlice.lastIndexOf('.'),
			initialSlice.lastIndexOf('，'),
			initialSlice.lastIndexOf(','),
			initialSlice.lastIndexOf('！'),
			initialSlice.lastIndexOf('!'),
			initialSlice.lastIndexOf('？'),
			initialSlice.lastIndexOf('?'),
			initialSlice.lastIndexOf('）'),
			initialSlice.lastIndexOf(')'),
			initialSlice.lastIndexOf('；'),
			initialSlice.lastIndexOf(';'),
			initialSlice.lastIndexOf('：'),
			initialSlice.lastIndexOf(':')
		);

		// 3. 如果找到了标点，就截取到标点前；否则直接使用 80 个字符的截取
		const finalSlice =
			lastPunctuationIndex > 0 ? initialSlice.slice(0, lastPunctuationIndex) : initialSlice;

		// 4. 加上省略号并返回
		return `${finalSlice}……`;
	});

	const updatedData = editFrontMatterField<PostFrontMatter, PostFrontMatter>(data, { description });

	return updatedData;
}
// ----------------- 添加 tags ------------------
export async function addTags(data: PostFrontMatter, content: string) {
	// 如果已经有 tags 字段，且不为空数组，则跳过
	if (data.tags && data.tags.length > 0) {
		return data;
	}

	const tags = await createTags(content);

	const updatedData = editFrontMatterField<PostFrontMatter, PostFrontMatter>(data, { tags });

	return updatedData;
}

// ------------------------- 添加文件名 ---------------------

async function addTitle(data: PostFrontMatter, content: string) {
	// 只修改 2026 年 8 月 19 日后创建的文件
	const sinceTime = new Date('2026-8-19');
	const createdTime = data.category === 'reading' ? data.saved : data.created;

	if (!isThisDateTime(data.title) || createdTime <= sinceTime) {
		return data;
	}
	const text = await convertMarkdownToText(content);
	// 正则 [...] 内包含：空白 \s、英文 , . ! ? ; :、中文 ，。！？；：、。filter(Boolean) 去掉前导分隔符产生的空串，?? '' 处理空文本。
	const title = text.split(/[\s,.!?;:，。！？；：、]+/).filter(Boolean)[0] ?? '';
	const updatedData = editFrontMatterField<PostFrontMatter, PostFrontMatter>(data, { title });
	return updatedData;
}

// ---------------- 文件重命名 -----------------------

async function renameFile(filePath: string, data: PostFrontMatter) {
	// 判断标题是否为时间格式字符串
	const isTitleDateTime = isThisDateTime(data.title);
	// 判断文件的创建时间，用于后续的
	const createDateTime = data.category === 'reading' ? data.saved : data.created;
	let newFileName: string;
	if (isTitleDateTime) {
		newFileName = formatDatetimeTofileName(createDateTime.toISOString());
	} else {
		const title = data.title
			.replace(/\.[^.]+$/, '') // 去掉扩展名
			.trim()
			.replace(/[^a-zA-Z0-9\u4e00-\u9fff\-_.~]/g, '_')
			.replace(/_+/g, '_')
			.replace(/^_|_$/g, '')
			.toLowerCase();
		newFileName = formatDatetimeTofileName(createDateTime.toISOString()) + '_' + title;
	}

	const newPath = path.join(path.dirname(filePath), newFileName + path.extname(filePath));
	// 文件重命名
	await rename(filePath, newPath);
	return newPath;
}

// -------- 任务执行区域，开放给外部函数调用 -------

export async function dailyTasksRunner(fullPath: string) {
	console.log(`🔄 处理文件：${fullPath}`);
	const fileContent = await readFile(fullPath, 'utf-8');
	const { frontMatter, content } = splitFrontMatterAndContent(fileContent);

	// 添加 description 字段
	let updatedData = await addDescription(frontMatter, content);

	// 添加 tags 字段
	updatedData = await addTags(updatedData, content);

	// 添加文件名
	updatedData = await addTitle(updatedData, content);

	// 文件重命名
	const newPath = await renameFile(fullPath, updatedData);

	await writeToMarkdownFile(updatedData, content, newPath);

	console.log(`✅ 处理完成：${fullPath}`);
}
