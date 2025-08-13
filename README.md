# Text-manipulation

一个基于 OOMOL 工作流的 TypeScript/JavaScript 文本处理库，支持编码转换、HTML/XML 处理、字符串变换等多种操作。

## 功能特性

### 🔤 大小写转换
- **大写/小写**: 标准大小写转换
- **首字母大写**: 首字母大写转换
- **标题格式**: 每个单词首字母大写
- **驼峰命名**: 驼峰格式转换
- **短横线命名**: 短横线格式转换
- **下划线命名**: 下划线格式转换
- **区域设置**: 支持特定区域的大小写转换

### ✂️ 字符串修剪和填充
- **修剪**: 移除空白字符或自定义字符
- **填充**: 为字符串添加填充（左侧、右侧或两侧）
- **自定义字符**: 指定自定义的修剪/填充字符

### 🌐 编码和解码
- **Base64**: Base64 字符串编码/解码
- **URL**: URL 编码/解码
- **文本编码**: 支持多种字符编码（UTF-8、UTF-16 等）
- **缓冲区操作**: 处理二进制数据转换

### 🏷️ HTML/XML 处理
- **标签移除**: 移除 HTML/XML 标签，支持选择性过滤
- **实体编码/解码**: 处理 HTML 和 XML 实体
- **灵活选项**: 配置实体级别和标签过滤

### 🔍 搜索和替换
- **简单替换**: 基本字符串替换
- **全部替换**: 全局字符串替换
- **正则替换**: 基于模式的替换，支持标志
- **匹配计数**: 跟踪替换次数

### 🧹 字符处理
- **移除数字**: 去除数字字符
- **移除字母**: 去除字母字符
- **保留字母数字**: 仅保留字母和数字
- **换行处理**: 处理不同的换行格式（Unix、Windows、Mac）
- **空白清理**: 移除多余空白

### 🔧 字符串操作
- **反转**: 反转字符串内容
- **重复**: 多次重复字符串
- **子字符串**: 提取字符串片段
- **分割**: 使用各种分隔符分割字符串
- **连接**: 组合字符串数组

### 📊 实用工具
- **长度计算**: Unicode 感知的长度计算
- **空值/空白检测**: 检查空字符串或仅包含空白的字符串
- **连接**: 组合多个字符串

## 🚀 快速开始

1. [官网](https://oomol.com/zh-CN/downloads/)下载 OOMOL
2. `社区` 模块搜索 `text-manipulation`
3. `Use` 该插件
4. 在默认工作流中完成参数的填写
5. 运行等待结果

## 支持的操作

| 操作 | 描述 | 必需选项 |
|------|------|----------|
| `uppercase` | 转换为大写 | 无 |
| `lowercase` | 转换为小写 | 无 |
| `capitalize` | 首字母大写 | 无 |
| `titleCase` | 标题格式转换 | 无 |
| `camelCase` | 转换为驼峰命名 | 无 |
| `kebabCase` | 转换为短横线命名 | 无 |
| `snakeCase` | 转换为下划线命名 | 无 |
| `trim` | 修剪空白/字符 | `trimChars?` |
| `trimLeft` | 左侧修剪 | `trimChars?` |
| `trimRight` | 右侧修剪 | `trimChars?` |
| `pad` | 字符串填充 | `padLength`, `padChars?` |
| `padLeft` | 左侧填充 | `padLength`, `padChars?` |
| `padRight` | 右侧填充 | `padLength`, `padChars?` |
| `stripHtml` | 移除 HTML 标签 | `onlyStripTags?` |
| `decodeHtmlEntities` | 解码 HTML 实体 | 无 |
| `encodeHtmlEntities` | 编码 HTML 实体 | `level?` |
| `toBase64` | Base64 编码 | 无 |
| `fromBase64` | Base64 解码 | 无 |
| `urlEncode` | URL 编码 | 无 |
| `urlDecode` | URL 解码 | 无 |
| `replace` | 替换首次匹配 | `searchValue`, `replaceValue?` |
| `replaceAll` | 替换所有匹配 | `searchValue`, `replaceValue?` |
| `replaceRegex` | 正则表达式替换 | `regexPattern`, `replaceValue?`, `regexFlags?` |
| `removeNumbers` | 移除数字字符 | 无 |
| `removeLetters` | 移除字母字符 | 无 |
| `keepAlphanumeric` | 仅保留字母数字 | 无 |
| `removeNewlines` | 移除换行符 | `replacementText?` |
| `normalizeNewlines` | 规范化换行符 | `newlineType?` |
| `removeExtraWhitespace` | 清理多余空格 | 无 |
| `reverse` | 反转字符串 | 无 |
| `repeat` | 重复字符串 | `repeatTimes` |
| `substring` | 提取子字符串 | `startPosition`, `endPosition?` |
| `split` | 分割字符串 | `splitSeparator`, `splitLimit?` |

## 🆘 支持

如果遇到问题或需要帮助：

* 📧 邮箱: honeysyt@gmail.com
* 🐛 问题反馈: [GitHub Issues](https://github.com/oomol-blocks/text-manipulation/issues)
* 📖 微信群支持: [微信群支持](https://oomol.com/img/qrcode@3x.png)
