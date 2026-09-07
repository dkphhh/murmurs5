import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat.js';
dayjs.extend(customParseFormat);

/**
 * 将 "YYYY-MM-DD HH:mm:ss" 转化为 "YYYY-MM-DDTHH:mm:ss+08:00"
 * @param input 原始时间字符串，例如 "2025-09-02 16:26:56"
 * @param offset 时区偏移，默认 "+08:00"
 * @returns 格式化后的带时区时间字符串
 */
export function convertDatetimeTextToIsoWithOffset(input: string, offset = '+08:00'): string {
	const m = input.match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}:\d{2})(?:\.\d+)?$/);
	if (!m) throw new Error(`时间格式不符合预期：${input}`);
	return `${m[1]}T${m[2]}${offset}`;
}

/**
 * 将给定的 Date 对象格式化为类似 ISO 的日期时间字符串（不含毫秒与时区信息）。
 *
 * 格式："YYYY-MM-DD HH:mm:ss"（各字段会补零至固定宽度）。
 *
 * @param d - 要格式化的 Date 对象（使用本地时间的年、月、日、时、分、秒）。
 * @returns 格式化后的字符串，例如 "2025-09-03 1l4:05:09"。
 *
 * @remarks
 * - 函数基于本地时间的 getFullYear/getMonth/getDate/getHours/getMinutes/getSeconds 生成字符串。
 * - 不会包含毫秒（.sss）和时区偏移（例如 "+08:00" 或 "Z"）。尽管函数名包含 "WithOffset"，当前实现并未附加任何时区偏移信息。
 * - 注意 JavaScript 中的月份索引从 0 开始，函数内部已对月份进行了 +1 以输出常见的 1-12 表示。
 *
 * @example
 * const s = formatIsoWithOffset(new Date(2025, 8, 3, 14, 5, 9));
 * // s === "2025-09-03 14:05:09"
 */
export function formatDatetimeToText(d: Date) {
	const yyyy = d.getFullYear();
	const MM = String(d.getMonth() + 1).padStart(2, '0');
	const dd = String(d.getDate()).padStart(2, '0');
	const hh = String(d.getHours()).padStart(2, '0');
	const mm = String(d.getMinutes()).padStart(2, '0');
	const ss = String(d.getSeconds()).padStart(2, '0');
	return `${yyyy}-${MM}-${dd} ${hh}:${mm}:${ss}`;
}

/**
 * 判断给定字符串是否能被解析为有效的日期/时间。
 *
 * 函数通过 `new Date(s)` 创建一个 Date 对象，并检查其时间戳是否为 NaN 来确定输入字符串是否表示有效的日期/时间。
 *
 * @param s - 要检测的字符串。
 * @returns 如果字符串可以解析为有效的日期/时间则返回 `true`，否则返回 `false`。
 *
 * @remarks
 * - 解析依赖于 JavaScript 引擎的 Date 解析规则，结果可能随运行环境（实现、时区、语言设置）而异。
 * - 对于不标准或模糊的日期字符串（如某些本地化格式或部分缺失的日期信息），不同环境可能给出不同结果。
 * - 空字符串、纯文本或明显无效的格式将返回 `false`。
 *
 * @example
 * // 返回 true
 * isThisDateTime('2020-01-01T00:00:00Z');
 *
 * @example
 * // 返回 false
 * isThisDateTime('not a date');
 */
export function isThisDateTime(s: string): boolean {
	return (
		dayjs(s, 'YYYY-MM-DD HH:mm:ss', true).isValid() ||
		dayjs(s, 'YYYY-MM-DDTHH:mm:ssZ', true).isValid()
	);
}

/**
 * 用于将 2018-06-30T16:00:00+08:00 格式的时间字符串改写为 2024-04-11_20-26-00 格式的时间字符串
 * @param isoString   2018-06-30T16:00:00+08:00 时间格式的字符串
 * @returns  2024-04-11_20-26-00 格式的时间字符串
 */
export function formatDatetimeTofileName(isoString: string): string {
	const d = new Date(isoString);
	const pad = (n: number) => String(n).padStart(2, '0');
	return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}_${pad(d.getHours())}-${pad(d.getMinutes())}-${pad(d.getSeconds())}`;
}

/**
 * 输出格式：20260915094100（即 YYYYMMDDHHmmss，无分隔符，各字段补零）
 * @param d 日期时间对象
 * @returns 形如 20260915094100（即 YYYYMMDDHHmmss，无分隔符，各字段补零）的字符串
 */
export function formatDatetimeToCompactText(d: Date): string {
	const yyyy = d.getFullYear();
	const MM = String(d.getMonth() + 1).padStart(2, '0');
	const dd = String(d.getDate()).padStart(2, '0');
	const hh = String(d.getHours()).padStart(2, '0');
	const mm = String(d.getMinutes()).padStart(2, '0');
	const ss = String(d.getSeconds()).padStart(2, '0');
	return `${yyyy}${MM}${dd}${hh}${mm}${ss}`;
}
