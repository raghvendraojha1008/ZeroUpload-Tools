export type SqlOutputTarget = 'typescript' | 'zod' | 'prisma'

export interface SqlColumn {
  name: string
  sqlType: string
  nullable: boolean
  isPrimaryKey: boolean
  hasDefault: boolean
}

export interface SqlTable {
  name: string
  columns: SqlColumn[]
}

export interface SqlConvertOptions {
  target: SqlOutputTarget
  camelCase: boolean
  dateAsDateObject: boolean
  exportTypes: boolean
  readonlyFields: boolean
}

function toCamelCase(str: string): string {
  return str.replace(/_([a-zA-Z0-9])/g, (_, ch) => ch.toUpperCase())
}

function toPascalCase(str: string): string {
  const camel = toCamelCase(str.replace(/^.*\./, ''))
  return camel.charAt(0).toUpperCase() + camel.slice(1)
}

function cleanIdent(raw: string): string {
  return raw.replace(/^[`"\[]|[`"\]]$/g, '').trim()
}

function splitTopLevelCommas(body: string): string[] {
  const parts: string[] = []
  let current = ''
  let depth = 0
  let inQuote: string | null = null

  for (let i = 0; i < body.length; i++) {
    const ch = body[i]
    if (inQuote) {
      current += ch
      if (ch === inQuote && body[i - 1] !== '\\') inQuote = null
    } else if (ch === "'" || ch === '"' || ch === '`') {
      inQuote = ch
      current += ch
    } else if (ch === '(') {
      depth++
      current += ch
    } else if (ch === ')') {
      depth = Math.max(0, depth - 1)
      current += ch
    } else if (ch === ',' && depth === 0) {
      if (current.trim()) parts.push(current.trim())
      current = ''
    } else {
      current += ch
    }
  }
  if (current.trim()) parts.push(current.trim())
  return parts
}

export function parseCreateTables(sql: string): SqlTable[] {
  // Strip -- line comments and /* */ block comments
  const cleaned = sql
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/--.*$/gm, '')

  const tables: SqlTable[] = []
  const tableRegex = /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?([^\s(]+)\s*\(/gi
  let match: RegExpExecArray | null

  while ((match = tableRegex.exec(cleaned)) !== null) {
    const tableName = cleanIdent(match[1])
    let idx = tableRegex.lastIndex
    let depth = 1
    let inQuote: string | null = null
    const start = idx

    while (idx < cleaned.length && depth > 0) {
      const ch = cleaned[idx]
      if (inQuote) {
        if (ch === inQuote && cleaned[idx - 1] !== '\\') inQuote = null
      } else if (ch === "'" || ch === '"') {
        inQuote = ch
      } else if (ch === '(') {
        depth++
      } else if (ch === ')') {
        depth--
      }
      idx++
    }

    const body = cleaned.slice(start, idx - 1)
    const items = splitTopLevelCommas(body)
    const columns: SqlColumn[] = []
    const pkColumns = new Set<string>()

    for (const item of items) {
      const pkMatch = item.match(/^(?:CONSTRAINT\s+\S+\s+)?PRIMARY\s+KEY\s*\(([^)]+)\)/i)
      if (pkMatch) {
        pkMatch[1].split(',').forEach((c) => pkColumns.add(cleanIdent(c)))
        continue
      }
      if (/^(CONSTRAINT|UNIQUE|FOREIGN|KEY|INDEX|CHECK|FULLTEXT)\b/i.test(item)) {
        continue
      }

      const colMatch = item.match(/^([`"\[]?[\w.-]+[`"\]]?)\s+([a-zA-Z0-9_]+(?:\s*\([^)]+\))?(?:\s+(?:PRECISION|VARYING|ZONE|WITH|WITHOUT|TIME))*)([\s\S]*)$/i)
      if (!colMatch) continue

      const colName = cleanIdent(colMatch[1])
      const sqlType = colMatch[2].trim().toUpperCase()
      const rest = colMatch[3] ?? ''

      const isPrimaryKey = /PRIMARY\s+KEY/i.test(rest)
      const notNull = /NOT\s+NULL/i.test(rest) || isPrimaryKey
      const hasDefault = /\bDEFAULT\b/i.test(rest) || /AUTO_INCREMENT|SERIAL/i.test(sqlType + ' ' + rest)

      columns.push({
        name: colName,
        sqlType,
        nullable: !notNull,
        isPrimaryKey,
        hasDefault,
      })
    }

    for (const col of columns) {
      if (pkColumns.has(col.name)) {
        col.isPrimaryKey = true
        col.nullable = false
      }
    }

    if (columns.length > 0) {
      tables.push({ name: tableName, columns })
    }
  }

  return tables
}

function mapToTsType(sqlType: string, dateAsDateObject: boolean): string {
  const base = sqlType.replace(/\([^)]*\)/g, '').trim()
  if (/^(INT|INTEGER|BIGINT|SMALLINT|TINYINT|MEDIUMINT|SERIAL|BIGSERIAL|SMALLSERIAL|DECIMAL|NUMERIC|FLOAT|DOUBLE|REAL|NUMBER|MONEY)/.test(base)) {
    return 'number'
  }
  if (/^(BOOL|BOOLEAN|BIT)/.test(base)) {
    return 'boolean'
  }
  if (/^(JSON|JSONB)/.test(base)) {
    return 'Record<string, unknown>'
  }
  if (/^(DATE|DATETIME|TIMESTAMP|TIMESTAMPTZ)/.test(base)) {
    return dateAsDateObject ? 'Date' : 'string'
  }
  if (/^(BYTEA|BLOB|BINARY|VARBINARY)/.test(base)) {
    return 'Uint8Array'
  }
  return 'string'
}

function mapToZodType(sqlType: string, dateAsDateObject: boolean): string {
  const base = sqlType.replace(/\([^)]*\)/g, '').trim()
  if (/^(INT|INTEGER|BIGINT|SMALLINT|TINYINT|MEDIUMINT|SERIAL|BIGSERIAL|SMALLSERIAL|DECIMAL|NUMERIC|FLOAT|DOUBLE|REAL|NUMBER)/.test(base)) {
    return 'z.number()'
  }
  if (/^(BOOL|BOOLEAN|BIT)/.test(base)) {
    return 'z.boolean()'
  }
  if (/^(UUID)/.test(base)) {
    return 'z.string().uuid()'
  }
  if (/^(JSON|JSONB)/.test(base)) {
    return 'z.record(z.string(), z.unknown())'
  }
  if (/^(DATE|DATETIME|TIMESTAMP|TIMESTAMPTZ)/.test(base)) {
    return dateAsDateObject ? 'z.coerce.date()' : 'z.string()'
  }
  return 'z.string()'
}

function mapToPrismaType(sqlType: string): string {
  const base = sqlType.replace(/\([^)]*\)/g, '').trim()
  if (/^(BIGINT|BIGSERIAL)/.test(base)) return 'BigInt'
  if (/^(INT|INTEGER|SMALLINT|TINYINT|MEDIUMINT|SERIAL|SMALLSERIAL)/.test(base)) return 'Int'
  if (/^(DECIMAL|NUMERIC)/.test(base)) return 'Decimal'
  if (/^(FLOAT|DOUBLE|REAL)/.test(base)) return 'Float'
  if (/^(BOOL|BOOLEAN)/.test(base)) return 'Boolean'
  if (/^(JSON|JSONB)/.test(base)) return 'Json'
  if (/^(DATE|DATETIME|TIMESTAMP|TIMESTAMPTZ)/.test(base)) return 'DateTime'
  if (/^(BYTEA|BLOB|BINARY)/.test(base)) return 'Bytes'
  return 'String'
}

export function sqlToCode(sql: string, options: SqlConvertOptions): string {
  const tables = parseCreateTables(sql)
  if (tables.length === 0) return ''

  const exp = options.exportTypes ? 'export ' : ''
  const ro = options.readonlyFields ? 'readonly ' : ''

  if (options.target === 'typescript') {
    return tables
      .map((table) => {
        const typeName = toPascalCase(table.name)
        const lines = [`${exp}interface ${typeName} {`]
        for (const col of table.columns) {
          const fieldName = options.camelCase ? toCamelCase(col.name) : col.name
          const tsType = mapToTsType(col.sqlType, options.dateAsDateObject)
          lines.push(`  ${ro}${fieldName}: ${tsType}${col.nullable ? ' | null' : ''};`)
        }
        lines.push('}')
        return lines.join('\n')
      })
      .join('\n\n')
  }

  if (options.target === 'zod') {
    const blocks = ["import { z } from 'zod';"]
    for (const table of tables) {
      const typeName = toPascalCase(table.name)
      const lines = [`${exp}const ${typeName}Schema = z.object({`]
      for (const col of table.columns) {
        const fieldName = options.camelCase ? toCamelCase(col.name) : col.name
        let zType = mapToZodType(col.sqlType, options.dateAsDateObject)
        if (col.nullable) zType += '.nullable()'
        lines.push(`  ${fieldName}: ${zType},`)
      }
      lines.push('});', `${exp}type ${typeName} = z.infer<typeof ${typeName}Schema>;`)
      blocks.push(lines.join('\n'))
    }
    return blocks.join('\n\n')
  }

  // Prisma
  return tables
    .map((table) => {
      const modelName = toPascalCase(table.name)
      const lines = [`model ${modelName} {`]
      for (const col of table.columns) {
        const fieldName = options.camelCase ? toCamelCase(col.name) : col.name
        const pType = mapToPrismaType(col.sqlType)
        const opt = col.nullable ? '?' : ''
        const attrs: string[] = []
        if (col.isPrimaryKey) attrs.push('@id')
        if (/SERIAL|AUTO_INCREMENT/i.test(col.sqlType) || (col.isPrimaryKey && pType === 'Int')) {
          attrs.push('@default(autoincrement())')
        }
        if (fieldName !== col.name) attrs.push(`@map("${col.name}")`)
        lines.push(`  ${fieldName} ${pType}${opt}${attrs.length ? ' ' + attrs.join(' ') : ''}`)
      }
      if (modelName.toLowerCase() !== table.name.toLowerCase()) {
        lines.push('', `  @@map("${table.name}")`)
      }
      lines.push('}')
      return lines.join('\n')
    })
    .join('\n\n')
}
