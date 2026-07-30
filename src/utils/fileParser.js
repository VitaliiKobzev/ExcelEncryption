import Papa from 'papaparse'

export function parseCsvFile(file) {
  return new Promise((resolve, reject) => {
    if (!file.name.toLowerCase().endsWith('.csv')) {
      reject(new Error('Поддерживаются только CSV-файлы (.csv)'))
      return
    }

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (h) => h.replace(/^\uFEFF/, '').trim(),
      complete(results) {
        if (results.errors.length > 0 && results.data.length === 0) {
          reject(new Error('Не удалось прочитать CSV: ' + results.errors[0].message))
          return
        }

        const rows = results.data.map((row) => {
          const cleaned = {}
          for (const [k, v] of Object.entries(row)) {
            cleaned[k] = v == null ? '' : String(v)
          }
          return cleaned
        })

        const columns = rows.length > 0 ? Object.keys(rows[0]) : (results.meta.fields ?? [])

        resolve({
          fileName: file.name,
          name: file.name,
          columns,
          rows,
        })
      },
      error(err) {
        reject(new Error('Ошибка чтения файла: ' + err.message))
      },
    })
  })
}

export function exportTableCsv(table, filename) {
  const csvString = Papa.unparse({
    fields: table.columns,
    data: table.rows,
  })

  const blob = new Blob([csvString], {
    type: 'text/csv;charset=utf-8',
  })

  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
