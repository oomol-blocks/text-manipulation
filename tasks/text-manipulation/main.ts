export type Inputs = {
    text: string;
    operation: "uppercase" | "lowercase" | "capitalize" | "titleCase" | "camelCase" | "kebabCase" | "snakeCase" | "trim" | "trimLeft" | "trimRight" | "pad" | "padLeft" | "padRight" | "stripHtml" | "decodeHtmlEntities" | "encodeHtmlEntities" | "toBase64" | "fromBase64" | "urlEncode" | "urlDecode" | "replace" | "replaceAll" | "replaceRegex" | "removeNumbers" | "removeLetters" | "keepAlphanumeric" | "removeNewlines" | "normalizeNewlines" | "removeExtraWhitespace" | "reverse" | "repeat" | "substring" | "split" | "custom";
    locale: string | null;
    level: "xml" | "HTML" | null;
    onlyStripTags: string[] | null;
    trimChars: string | null;
    padLength: number | null;
    padChars: string | null;
    searchValue: string | null;
    replaceValue: string | null;
    regexPattern: string | null;
    regexFlags: string | null;
    repeatTimes: number | null;
    startPosition: number | null;
    endPosition: number | null;
    substrStart: number | null;
    substrLength: number | null;
    splitSeparator: string | null;
    splitLimit: number | null;
    newlineType: "unix" | "windows" | "mac" | null;
    replacementText: string | null;
    customFunction: string | null;
    encoding: string | null;
    texts: string[] | null;
    joinSeparator: string | null;
};
export type Outputs = {
    result: any;
    original: string;
    operation: string;
    stats: { originalLength: number; charactersChanged: number; resultLength: number; processingTime: number };
    error: string | null;
    splitResult: string[] | null;
    bufferResult: any;
    metadata: Record<string, any>;
};

import type { Context } from "@oomol/types/oocana";
import { EntityLevel } from "entities";
import { TextOperationOptions, TextOperationResult, TextManipulation } from "../../utils";

export default async function(
    params: Inputs,
    context: Context<Inputs, Outputs>
): Promise<Partial<Outputs>> {
    
    const startTime = Date.now();
    const { text, operation } = params;
    
    try {
        // 输入验证
        if (typeof text !== 'string') {
            return {
                result: '',
                original: text,
                operation,
                error: 'Input text must be a string',
                stats: {
                    originalLength: 0,
                    resultLength: 0,
                    charactersChanged: 0,
                    processingTime: Date.now() - startTime
                }
            };
        }
        
        // 构建选项对象
        const options: TextOperationOptions = {
            // trim 相关
            trimChars: params.trimChars,
            
            // pad 相关
            padLength: params.padLength,
            padChars: params.padChars,
            
            // replace 相关
            searchValue: params.searchValue,
            replaceValue: params.replaceValue,
            
            // regex 相关
            regexPattern: params.regexPattern,
            regexFlags: params.regexFlags,
            
            // repeat 相关
            repeatTimes: params.repeatTimes,
            
            // substring 相关
            startPosition: params.startPosition,
            endPosition: params.endPosition,
            
            // substr 相关
            substrStart: params.substrStart,
            substrLength: params.substrLength,
            
            // split 相关
            splitSeparator: params.splitSeparator,
            splitLimit: params.splitLimit,
            
            // newline 相关
            newlineType: params.newlineType,
            replacementText: params.replacementText,
            
            // custom 相关
            customFunction: params.customFunction,
            
            // encoding 相关
            encoding: params.encoding,
            
            // join 相关
            texts: params.texts,
            joinSeparator: params.joinSeparator,
            
            // 通用选项
            locale: params.locale,
            level: params.level as unknown as EntityLevel,
            onlyStripTags: params.onlyStripTags
        };
        
        const result: TextOperationResult = await TextManipulation.executeOperation(
            text, 
            operation, 
            options
        );
        
        const processingTime = Date.now() - startTime;
        
        // 计算结果长度
        const resultLength = typeof result.result === 'string' ? result.result.length : 
                           Array.isArray(result.result) ? result.result.length :
                           Buffer.isBuffer(result.result) ? result.result.length :
                           typeof result.result === 'number' || typeof result.result === 'boolean' ? 
                           String(result.result).length : 0;
        
        const charactersChanged = Math.abs(text.length - resultLength);
        
        return {
            result: result.result,
            original: text,
            operation,
            stats: {
                originalLength: text.length,
                resultLength,
                charactersChanged,
                processingTime
            },
            splitResult: result.splitResult,
            bufferResult: result.bufferResult,
            metadata: result.metadata
        };
        
    } catch (error) {
        const processingTime = Date.now() - startTime;
        
        return {
            result: text, // 出错时返回原始文本
            original: text,
            operation,
            error: error instanceof Error ? error.message : 'Unknown error occurred',
            stats: {
                originalLength: text.length,
                resultLength: text.length,
                charactersChanged: 0,
                processingTime
            }
        };
    }
}
