import lodash from 'lodash';
import * as iconv from 'iconv-lite';
import { stripHtml } from 'string-strip-html';
import { decode, encode, EntityLevel } from 'entities';


export interface TextOperationOptions {
    // 通用选项
    locale?: string;
    level?: EntityLevel;
    onlyStripTags?: string[];

    // trim 相关
    trimChars?: string;

    // pad 相关
    padLength?: number;
    padChars?: string;

    // replace 相关
    searchValue?: string | RegExp;
    replaceValue?: string;

    // regex 相关
    regexPattern?: string;
    regexFlags?: string;

    // repeat 相关
    repeatTimes?: number;

    // substring 相关
    startPosition?: number;
    endPosition?: number;

    // substr 相关
    substrStart?: number;
    substrLength?: number;

    // split 相关
    splitSeparator?: string | RegExp;
    splitLimit?: number;

    // newline 相关
    newlineType?: 'unix' | 'windows' | 'mac';
    replacementText?: string;

    // custom 相关
    customFunction?: string;

    // encoding 相关
    encoding?: string;

    // join 相关
    texts?: string[];
    joinSeparator?: string;
}

/**
 * 文本操作结果接口
 */
export interface TextOperationResult {
    result: string | number | boolean | string[] | Buffer;
    splitResult?: string[];
    bufferResult?: Buffer;
    metadata?: Record<string, any>;
}

/**
 * TextManipulation 类 - 提供各种文本处理功能
 */
export class TextManipulation {

    /**
     * 统一的操作执行入口
     */
    static async executeOperation(
        text: string,
        operation: string,
        options: TextOperationOptions = {}
    ): Promise<TextOperationResult> {

        let result: string | number | boolean | string[] | Buffer = text;
        let splitResult: string[] | undefined;
        let bufferResult: Buffer | undefined;
        let metadata: Record<string, any> = {};

        switch (operation) {
            // ==================== 大小写转换 ====================
            case 'uppercase':
                result = this.uppercase(text);
                break;

            case 'lowercase':
                result = this.lowercase(text);
                break;

            case 'capitalize':
                result = this.capitalize(text);
                break;

            case 'titleCase':
                result = this.titleCase(text);
                break;

            case 'camelCase':
                result = this.camelCase(text);
                break;

            case 'kebabCase':
                result = this.kebabCase(text);
                break;

            case 'snakeCase':
                result = this.snakeCase(text);
                break;

            case 'localeUpperCase':
                result = this.localeUpperCase(text, options.locale);
                break;

            case 'localeLowerCase':
                result = this.localeLowerCase(text, options.locale);
                break;

            // ==================== 修剪和填充 ====================
            case 'trim':
                result = this.trim(text, options.trimChars);
                break;

            case 'trimLeft':
                result = this.trimLeft(text, options.trimChars);
                break;

            case 'trimRight':
                result = this.trimRight(text, options.trimChars);
                break;

            case 'pad':
                if (typeof options.padLength !== 'number' || options.padLength < 0) {
                    throw new Error('padLength must be a non-negative number');
                }
                result = this.pad(text, options.padLength, options.padChars || ' ');
                break;

            case 'padLeft':
                if (typeof options.padLength !== 'number' || options.padLength < 0) {
                    throw new Error('padLength must be a non-negative number');
                }
                result = this.padLeft(text, options.padLength, options.padChars || ' ');
                break;

            case 'padRight':
                if (typeof options.padLength !== 'number' || options.padLength < 0) {
                    throw new Error('padLength must be a non-negative number');
                }
                result = this.padRight(text, options.padLength, options.padChars || ' ');
                break;

            // ==================== HTML/XML 处理 ====================
            case 'stripHtml':
                result = this.stripHtmlTags(text, { onlyStripTags: options.onlyStripTags });
                const stripResult = stripHtml(text);
                metadata.strippedTags = stripResult.result?.length || 0;
                break;

            case 'decodeHtmlEntities':
                result = this.decodeHtmlEntities(text);
                break;

            case 'encodeHtmlEntities':
                result = this.encodeHtmlEntities(text, { level: options.level as EntityLevel });
                break;

            case 'decodeXmlEntities':
                result = this.decodeXmlEntities(text);
                break;

            case 'encodeXmlEntities':
                result = this.encodeXmlEntities(text);
                break;

            // ==================== 编码/解码 ====================
            case 'encodeText':
                bufferResult = this.encodeText(text, options.encoding);
                result = bufferResult.toString('hex'); // 返回十六进制表示
                break;

            case 'decodeText':
                // 这里假设输入的text是十六进制字符串
                try {
                    const buffer = Buffer.from(text, 'hex');
                    result = this.decodeText(buffer, options.encoding);
                } catch (error) {
                    throw new Error('Invalid hex string for decoding');
                }
                break;

            case 'toBase64':
                result = this.toBase64(text);
                bufferResult = Buffer.from(text, 'utf8');
                break;

            case 'fromBase64':
                try {
                    result = this.fromBase64(text);
                    bufferResult = Buffer.from(text, 'base64');
                } catch (error) {
                    throw new Error('Invalid base64 string');
                }
                break;

            case 'urlEncode':
                result = this.urlEncode(text);
                break;

            case 'urlDecode':
                try {
                    result = this.urlDecode(text);
                } catch (error) {
                    throw new Error('Invalid URL encoded string');
                }
                break;

            // ==================== 搜索替换 ====================
            case 'replace':
                if (!options.searchValue) {
                    throw new Error('searchValue is required for replace operation');
                }
                result = this.replace(text, options.searchValue, options.replaceValue || '');
                metadata.replacements = 1;
                break;

            case 'replaceAll':
                if (!options.searchValue || typeof options.searchValue !== 'string') {
                    throw new Error('searchValue (string) is required for replaceAll operation');
                }

                // 更高效的替换计数方式
                let replacementCount = 0;
                const searchValue = options.searchValue;
                const replaceValue = options.replaceValue || '';

                if (searchValue.length === 0) {
                    result = text;
                    replacementCount = 0;
                } else {
                    // 计算匹配次数
                    let index = 0;
                    while ((index = text.indexOf(searchValue, index)) !== -1) {
                        replacementCount++;
                        index += searchValue.length;
                    }

                    result = text.replaceAll(searchValue, replaceValue);
                }

                metadata.replacements = replacementCount;
                break;

            case 'replaceRegex':
                if (!options.regexPattern) {
                    throw new Error('regexPattern is required for replaceRegex operation');
                }
                try {
                    result = this.replaceRegex(text, options.regexPattern, options.replaceValue || '', options.regexFlags);
                } catch (error) {
                    throw new Error(`Invalid regex pattern: ${error instanceof Error ? error.message : 'Unknown error'}`);
                }
                break;

            // ==================== 字符处理 ====================
            case 'removeNumbers':
                result = this.removeNumbers(text);
                metadata.removedNumbers = text.length - (result as string).length;
                break;

            case 'removeLetters':
                result = this.removeLetters(text);
                metadata.removedLetters = text.length - (result as string).length;
                break;

            case 'keepAlphanumeric':
                result = this.keepAlphanumeric(text);
                metadata.removedSpecialChars = text.length - (result as string).length;
                break;

            case 'removeNewlines':
                result = this.removeNewlines(text, options.replacementText || ' ');
                break;

            case 'normalizeNewlines':
                result = this.normalizeNewlines(text, options.newlineType);
                break;

            case 'removeExtraWhitespace':
                result = this.removeExtraWhitespace(text);
                break;

            // ==================== 字符串操作 ====================
            case 'reverse':
                result = this.reverse(text);
                break;

            case 'repeat':
                if (typeof options.repeatTimes !== 'number' || options.repeatTimes < 0 || !Number.isInteger(options.repeatTimes)) {
                    throw new Error('repeatTimes must be a non-negative integer');
                }
                result = this.repeat(text, options.repeatTimes);
                break;

            case 'substring':
                if (typeof options.startPosition !== 'number') {
                    throw new Error('startPosition is required for substring operation');
                }
                result = this.substring(text, options.startPosition, options.endPosition);
                break;

            case 'substr':
                if (typeof options.substrStart !== 'number') {
                    throw new Error('substrStart is required for substr operation');
                }
                result = this.substr(text, options.substrStart, options.substrLength);
                break;

            case 'split':
                if (!options.splitSeparator) {
                    throw new Error('splitSeparator is required for split operation');
                }
                splitResult = this.split(text, options.splitSeparator, options.splitLimit);
                result = splitResult.join(' | '); // 用于显示
                metadata.splitCount = splitResult.length;
                break;

            // ==================== 实用工具 ====================
            case 'getLength':
                result = this.getLength(text);
                break;

            case 'isEmpty':
                result = this.isEmpty(text);
                break;

            case 'isBlank':
                result = this.isBlank(text);
                break;

            case 'concat':
                if (!options.texts || !Array.isArray(options.texts)) {
                    throw new Error('texts array is required for concat operation');
                }
                result = this.concat(text, ...options.texts);
                break;

            case 'join':
                if (!options.texts || !Array.isArray(options.texts)) {
                    throw new Error('texts array is required for join operation');
                }
                result = this.join(options.texts, options.joinSeparator);
                break;

            // ==================== 高级操作 ====================
            case 'custom':
                if (!options.customFunction) {
                    throw new Error('customFunction is required for custom operation');
                }
                try {
                    // 安全地执行自定义函数
                    const func = new Function('text', `return (${options.customFunction})(text);`) as () => string;
                    result = this.custom(text, func);
                } catch (error) {
                    throw new Error(`Custom function error: ${error instanceof Error ? error.message : 'Unknown error'}`);
                }
                break;

            default:
                throw new Error(`Unknown operation: ${operation}`);
        }

        return {
            result,
            splitResult,
            bufferResult,
            metadata
        };
    }

    // ==================== 大小写转换 ====================

    /**
     * 转换为大写
     */
    static uppercase(text: string): string {
        if (typeof text !== 'string') {
            throw new Error('Input must be a string');
        }
        return text.toUpperCase();
    }

    /**
     * 转换为小写
     */
    static lowercase(text: string): string {
        if (typeof text !== 'string') {
            throw new Error('Input must be a string');
        }
        return text.toLowerCase();
    }

    /**
     * 首字母大写
     */
    static capitalize(text: string): string {
        if (typeof text !== 'string') {
            throw new Error('Input must be a string');
        }
        return lodash.capitalize(text);
    }

    /**
     * 标题格式（每个单词首字母大写）
     */
    static titleCase(text: string): string {
        if (typeof text !== 'string') {
            throw new Error('Input must be a string');
        }
        return lodash.startCase(text);
    }

    /**
     * 驼峰命名
     */
    static camelCase(text: string): string {
        if (typeof text !== 'string') {
            throw new Error('Input must be a string');
        }
        return lodash.camelCase(text);
    }

    /**
     * 烤肉串命名（kebab-case）
     */
    static kebabCase(text: string): string {
        if (typeof text !== 'string') {
            throw new Error('Input must be a string');
        }
        return lodash.kebabCase(text);
    }

    /**
     * 蛇形命名（snake_case）
     */
    static snakeCase(text: string): string {
        if (typeof text !== 'string') {
            throw new Error('Input must be a string');
        }
        return lodash.snakeCase(text);
    }

    /**
     * 根据区域设置的大写转换
     */
    static localeUpperCase(text: string, locale?: string): string {
        if (typeof text !== 'string') {
            throw new Error('Input must be a string');
        }
        return text.toLocaleUpperCase(locale);
    }

    /**
     * 根据区域设置的小写转换
     */
    static localeLowerCase(text: string, locale?: string): string {
        if (typeof text !== 'string') {
            throw new Error('Input must be a string');
        }
        return text.toLocaleLowerCase(locale);
    }

    // ==================== 编码/解码 ====================

    /**
     * 文本编码
     */
    static encodeText(text: string, encoding: string = 'utf8'): Buffer {
        if (typeof text !== 'string') {
            throw new Error('Input must be a string');
        }
        try {
            return iconv.encode(text, encoding);
        } catch (error) {
            throw new Error(`Encoding failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }

    /**
     * 文本解码
     */
    static decodeText(buffer: Buffer, encoding: string = 'utf8'): string {
        if (!Buffer.isBuffer(buffer)) {
            throw new Error('Input must be a Buffer');
        }
        try {
            return iconv.decode(buffer, encoding);
        } catch (error) {
            throw new Error(`Decoding failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }

    /**
     * Base64 编码
     */
    static toBase64(text: string): string {
        if (typeof text !== 'string') {
            throw new Error('Input must be a string');
        }
        return Buffer.from(text, 'utf8').toString('base64');
    }

    /**
     * Base64 解码
     */
    static fromBase64(base64: string): string {
        if (typeof base64 !== 'string') {
            throw new Error('Input must be a string');
        }
        try {
            return Buffer.from(base64, 'base64').toString('utf8');
        } catch (error) {
            throw new Error('Invalid base64 string');
        }
    }

    /**
     * URL 编码
     */
    static urlEncode(text: string): string {
        if (typeof text !== 'string') {
            throw new Error('Input must be a string');
        }
        return encodeURIComponent(text);
    }

    /**
     * URL 解码
     */
    static urlDecode(text: string): string {
        if (typeof text !== 'string') {
            throw new Error('Input must be a string');
        }
        try {
            return decodeURIComponent(text);
        } catch (error) {
            throw new Error('Invalid URL encoded string');
        }
    }

    // ==================== HTML/XML 处理 ====================

    /**
     * 移除 HTML 标签
     */
    static stripHtmlTags(html: string, options?: { onlyStripTags?: string[] }): string {
        if (typeof html !== 'string') {
            throw new Error('Input must be a string');
        }

        const result = stripHtml(html, {
            onlyStripTags: options?.onlyStripTags
        });

        return result.result;
    }

    /**
     * 解码 HTML 实体
     */
    static decodeHtmlEntities(text: string): string {
        if (typeof text !== 'string') {
            throw new Error('Input must be a string');
        }
        return decode(text);
    }

    /**
     * 编码 HTML 实体
     */
    static encodeHtmlEntities(text: string, options?: { level?: EntityLevel }): string {
        if (typeof text !== 'string') {
            throw new Error('Input must be a string');
        }
        return encode(text, { level: options?.level || EntityLevel.HTML });
    }

    /**
     * 解码 XML 实体
     */
    static decodeXmlEntities(text: string): string {
        if (typeof text !== 'string') {
            throw new Error('Input must be a string');
        }
        return decode(text, { level: EntityLevel.XML });
    }

    /**
     * 编码 XML 实体
     */
    static encodeXmlEntities(text: string): string {
        if (typeof text !== 'string') {
            throw new Error('Input must be a string');
        }
        return encode(text, { level: EntityLevel.XML });
    }

    // ==================== 字符串操作 ====================

    /**
     * 修剪字符串
     */
    static trim(text: string, chars?: string): string {
        if (typeof text !== 'string') {
            throw new Error('Input must be a string');
        }
        return chars ? lodash.trim(text, chars) : text.trim();
    }

    /**
     * 左侧修剪
     */
    static trimLeft(text: string, chars?: string): string {
        if (typeof text !== 'string') {
            throw new Error('Input must be a string');
        }
        return chars ? lodash.trimStart(text, chars) : text.trimStart();
    }

    /**
     * 右侧修剪
     */
    static trimRight(text: string, chars?: string): string {
        if (typeof text !== 'string') {
            throw new Error('Input must be a string');
        }
        return chars ? lodash.trimEnd(text, chars) : text.trimEnd();
    }

    /**
     * 字符串填充
     */
    static pad(text: string, length: number, chars: string = ' '): string {
        if (typeof text !== 'string') {
            throw new Error('Input must be a string');
        }
        if (typeof length !== 'number' || length < 0) {
            throw new Error('Length must be a non-negative number');
        }
        return lodash.pad(text, length, chars);
    }

    /**
     * 左侧填充
     */
    static padLeft(text: string, length: number, chars: string = ' '): string {
        if (typeof text !== 'string') {
            throw new Error('Input must be a string');
        }
        if (typeof length !== 'number' || length < 0) {
            throw new Error('Length must be a non-negative number');
        }
        return lodash.padStart(text, length, chars);
    }

    /**
     * 右侧填充
     */
    static padRight(text: string, length: number, chars: string = ' '): string {
        if (typeof text !== 'string') {
            throw new Error('Input must be a string');
        }
        if (typeof length !== 'number' || length < 0) {
            throw new Error('Length must be a non-negative number');
        }
        return lodash.padEnd(text, length, chars);
    }

    /**
     * 重复字符串
     */
    static repeat(text: string, times: number): string {
        if (typeof text !== 'string') {
            throw new Error('Input must be a string');
        }
        if (typeof times !== 'number' || times < 0 || !Number.isInteger(times)) {
            throw new Error('Times must be a non-negative integer');
        }
        return text.repeat(times);
    }

    // ==================== 搜索和替换 ====================

    /**
     * 字符串替换
     */
    static replace(text: string, searchValue: string | RegExp, replaceValue: string): string {
        if (typeof text !== 'string') {
            throw new Error('Input must be a string');
        }
        return text.replace(searchValue, replaceValue);
    }

    /**
     * 替换所有匹配项
     */
    static replaceAll(text: string, searchValue: string, replaceValue: string): string {
        if (typeof text !== 'string') {
            throw new Error('Input must be a string');
        }
        if (typeof searchValue !== 'string') {
            throw new Error('Search value must be a string');
        }
        return text.replaceAll(searchValue, replaceValue);
    }

    /**
     * 使用正则表达式替换
     */
    static replaceRegex(text: string, pattern: string, replacement: string, flags?: string): string {
        if (typeof text !== 'string') {
            throw new Error('Input must be a string');
        }
        try {
            const regex = new RegExp(pattern, flags);
            return text.replace(regex, replacement);
        } catch (error) {
            throw new Error(`Invalid regex pattern: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }

    // ==================== 子字符串操作 ====================

    /**
     * 提取子字符串
     */
    static substring(text: string, start: number, end?: number): string {
        if (typeof text !== 'string') {
            throw new Error('Input must be a string');
        }
        if (typeof start !== 'number') {
            throw new Error('Start position must be a number');
        }
        return end !== undefined ? text.substring(start, end) : text.substring(start);
    }

    /**
     * 从指定位置提取指定长度的字符串
     */
    static substr(text: string, start: number, length?: number): string {
        if (typeof text !== 'string') {
            throw new Error('Input must be a string');
        }
        if (typeof start !== 'number') {
            throw new Error('Start position must be a number');
        }

        // 使用 slice 替代已弃用的 substr
        if (length !== undefined) {
            return text.slice(start, start + length);
        }
        return text.slice(start);
    }

    /**
     * 字符串分割
     */
    static split(text: string, separator: string | RegExp, limit?: number): string[] {
        if (typeof text !== 'string') {
            throw new Error('Input must be a string');
        }
        return limit !== undefined ? text.split(separator, limit) : text.split(separator);
    }

    // ==================== 字符操作 ====================

    /**
     * 移除换行符
     */
    static removeNewlines(text: string, replacement: string = ' '): string {
        if (typeof text !== 'string') {
            throw new Error('Input must be a string');
        }
        return text.replace(/[\r\n]+/g, replacement);
    }

    /**
     * 标准化换行符
     */
    static normalizeNewlines(text: string, type: 'unix' | 'windows' | 'mac' = 'unix'): string {
        if (typeof text !== 'string') {
            throw new Error('Input must be a string');
        }

        // 首先统一为 \n
        let normalized = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

        // 然后转换为目标格式
        switch (type) {
            case 'windows':
                return normalized.replace(/\n/g, '\r\n');
            case 'mac':
                return normalized.replace(/\n/g, '\r');
            case 'unix':
            default:
                return normalized;
        }
    }

    /**
     * 移除多余空白字符
     */
    static removeExtraWhitespace(text: string): string {
        if (typeof text !== 'string') {
            throw new Error('Input must be a string');
        }
        return text.replace(/\s+/g, ' ').trim();
    }

    /**
     * 移除数字
     */
    static removeNumbers(text: string): string {
        if (typeof text !== 'string') {
            throw new Error('Input must be a string');
        }
        return text.replace(/\d/g, '');
    }

    /**
     * 移除字母
     */
    static removeLetters(text: string): string {
        if (typeof text !== 'string') {
            throw new Error('Input must be a string');
        }
        return text.replace(/[a-zA-Z]/g, '');
    }

    /**
     * 只保留字母和数字
     */
    static keepAlphanumeric(text: string): string {
        if (typeof text !== 'string') {
            throw new Error('Input must be a string');
        }
        return text.replace(/[^a-zA-Z0-9]/g, '');
    }

    // ==================== 实用工具 ====================

    /**
     * 字符串长度（支持 Unicode）
     */
    static getLength(text: string): number {
        if (typeof text !== 'string') {
            throw new Error('Input must be a string');
        }
        return [...text].length; // 支持 Unicode 正确计数
    }

    /**
     * 检查是否为空字符串
     */
    static isEmpty(text: string): boolean {
        return typeof text === 'string' && text.length === 0;
    }

    /**
     * 检查是否为空白字符串
     */
    static isBlank(text: string): boolean {
        return typeof text === 'string' && text.trim().length === 0;
    }

    /**
     * 反转字符串
     */
    static reverse(text: string): string {
        if (typeof text !== 'string') {
            throw new Error('Input must be a string');
        }
        return [...text].reverse().join('');
    }

    /**
     * 字符串连接
     */
    static concat(...texts: string[]): string {
        return texts.filter(text => typeof text === 'string').join('');
    }

    /**
     * 使用分隔符连接
     */
    static join(texts: string[], separator: string = ''): string {
        if (!Array.isArray(texts)) {
            throw new Error('First argument must be an array');
        }
        return texts.filter(text => typeof text === 'string').join(separator);
    }

    // ==================== 高级功能 ====================

    /**
     * 批量处理操作
     */
    static process(text: string, operations: Array<{ type: string; params?: any }>): {
        original: string;
        result: string;
        operations: string[];
        metadata?: Record<string, any>;
    } {
        if (typeof text !== 'string') {
            throw new Error('Input must be a string');
        }

        let result = text;
        const appliedOperations: string[] = [];

        for (const operation of operations) {
            try {
                switch (operation.type) {
                    case 'uppercase':
                        result = this.uppercase(result);
                        break;
                    case 'lowercase':
                        result = this.lowercase(result);
                        break;
                    case 'capitalize':
                        result = this.capitalize(result);
                        break;
                    case 'trim':
                        result = this.trim(result, operation.params?.chars);
                        break;
                    case 'replace':
                        result = this.replace(result, operation.params?.searchValue, operation.params?.replaceValue);
                        break;
                    case 'stripHtml':
                        result = this.stripHtmlTags(result);
                        break;
                    case 'camelCase':
                        result = this.camelCase(result);
                        break;
                    case 'kebabCase':
                        result = this.kebabCase(result);
                        break;
                    case 'snakeCase':
                        result = this.snakeCase(result);
                        break;
                    default:
                        throw new Error(`Unknown operation: ${operation.type}`);
                }
                appliedOperations.push(operation.type);
            } catch (error) {
                throw new Error(`Failed to apply operation ${operation.type}: ${error instanceof Error ? error.message : 'Unknown error'}`);
            }
        }

        return {
            original: text,
            result,
            operations: appliedOperations
        };
    }

    /**
     * 自定义处理函数
     */
    static custom(text: string, processor: (input: string) => string): string {
        if (typeof text !== 'string') {
            throw new Error('Input must be a string');
        }
        if (typeof processor !== 'function') {
            throw new Error('Processor must be a function');
        }
        return processor(text);
    }
}
