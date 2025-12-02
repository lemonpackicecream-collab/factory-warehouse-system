/**
 * 导出工具函数
 */

/**
 * 导出数据为Excel文件（CSV格式，兼容Excel）
 * @param {Array} data - 要导出的数据数组
 * @param {Array} headers - 表头数组
 * @param {Array} keys - 数据字段键名数组
 * @param {String} filename - 文件名（不含扩展名）
 */
export function exportToExcel(data, headers, keys, filename = 'export') {
  if (!data || data.length === 0) {
    alert('没有数据可导出')
    return
  }

  // 添加 BOM 以确保 Excel 正确识别 UTF-8
  let csvContent = '\uFEFF'
  
  // 添加表头
  csvContent += headers.join(',') + '\n'
  
  // 添加数据行
  data.forEach(row => {
    const values = keys.map(key => {
      let value = row[key]
      if (value === null || value === undefined) {
        value = ''
      }
      // 转换为字符串并处理特殊字符
      value = String(value)
      // 如果包含逗号、换行或双引号，需要用双引号包裹
      if (value.includes(',') || value.includes('\n') || value.includes('"')) {
        value = '"' + value.replace(/"/g, '""') + '"'
      }
      return value
    })
    csvContent += values.join(',') + '\n'
  })

  // 创建 Blob 对象
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  
  // 创建下载链接
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  
  link.setAttribute('href', url)
  link.setAttribute('download', `${filename}_${formatDate()}.csv`)
  link.style.visibility = 'hidden'
  
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  
  // 释放 URL 对象
  URL.revokeObjectURL(url)
}

/**
 * 导出数据为PDF（使用打印功能）
 * @param {String} title - PDF标题
 * @param {Array} data - 要导出的数据数组
 * @param {Array} headers - 表头数组
 * @param {Array} keys - 数据字段键名数组
 */
export function exportToPDF(title, data, headers, keys) {
  if (!data || data.length === 0) {
    alert('没有数据可导出')
    return
  }

  // 创建打印内容
  const printWindow = window.open('', '_blank')
  
  let tableHTML = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>${title}</title>
      <style>
        body {
          font-family: 'Microsoft YaHei', Arial, sans-serif;
          padding: 20px;
        }
        h1 {
          text-align: center;
          color: #333;
          margin-bottom: 20px;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 20px;
        }
        th, td {
          border: 1px solid #ddd;
          padding: 10px 8px;
          text-align: left;
        }
        th {
          background-color: #409EFF;
          color: white;
          font-weight: bold;
        }
        tr:nth-child(even) {
          background-color: #f9f9f9;
        }
        tr:hover {
          background-color: #f5f5f5;
        }
        .footer {
          margin-top: 20px;
          text-align: right;
          color: #666;
          font-size: 12px;
        }
        @media print {
          body { -webkit-print-color-adjust: exact; }
        }
      </style>
    </head>
    <body>
      <h1>${title}</h1>
      <table>
        <thead>
          <tr>
            <th>序号</th>
            ${headers.map(h => `<th>${h}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
  `
  
  data.forEach((row, index) => {
    tableHTML += '<tr>'
    tableHTML += `<td>${index + 1}</td>`
    keys.forEach(key => {
      const value = row[key] !== null && row[key] !== undefined ? row[key] : ''
      tableHTML += `<td>${value}</td>`
    })
    tableHTML += '</tr>'
  })

  tableHTML += `
        </tbody>
      </table>
      <div class="footer">
        导出时间：${new Date().toLocaleString('zh-CN')} | 共 ${data.length} 条记录
      </div>
      <script>
        window.onload = function() {
          window.print();
        }
      <\/script>
    </body>
    </html>
  `

  printWindow.document.write(tableHTML)
  printWindow.document.close()
}

/**
 * 格式化日期为 YYYYMMDD_HHmmss
 */
function formatDate() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const hours = String(now.getHours()).padStart(2, '0')
  const minutes = String(now.getMinutes()).padStart(2, '0')
  const seconds = String(now.getSeconds()).padStart(2, '0')
  return `${year}${month}${day}_${hours}${minutes}${seconds}`
}

