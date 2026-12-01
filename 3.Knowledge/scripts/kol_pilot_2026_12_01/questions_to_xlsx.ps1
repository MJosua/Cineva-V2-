param([Parameter(Mandatory = $true)][string]$JsonPath, [Parameter(Mandatory = $true)][string]$OutPath)
# Builds a question workbook through Excel COM from a layout-driven payload (see questions_to_xlsx.cjs).
# Colours are BGR integers: R + G*256 + B*65536. In PowerShell the comma binds tighter than +, so concatenations inside arrays are parenthesised.
$ErrorActionPreference = 'Stop'
function Rgb([int]$r, [int]$g, [int]$b) { return $r + ($g * 256) + ($b * 65536) }
function ColLetter([int]$n) { return [string][char](64 + $n) }   # 1 -> A; the layouts stay under 26 columns
$brown = Rgb 72 51 38; $white = Rgb 255 255 255; $cream = Rgb 250 245 238; $inputFill = Rgb 255 251 219; $block = Rgb 252 228 214; $grid = Rgb 214 203 190
$data = Get-Content -Raw -Encoding UTF8 -LiteralPath $JsonPath | ConvertFrom-Json
$layout = @($data.layout); $items = @($data.rows)
$xl = New-Object -ComObject Excel.Application
$xl.Visible = $false; $xl.DisplayAlerts = $false
$wb = $null
try {
  $wb = $xl.Workbooks.Add()
  while ($wb.Worksheets.Count -lt 3) { [void]$wb.Worksheets.Add([Type]::Missing, $wb.Worksheets.Item($wb.Worksheets.Count)) }
  $ws = $wb.Worksheets.Item(1); $ws.Name = $data.sheetName
  $sum = $wb.Worksheets.Item(2); $sum.Name = 'Ringkasan'
  $ord = $wb.Worksheets.Item(3); $ord.Name = 'Urutan menjawab'
  $q = "'" + $data.sheetName + "'"                            # quoted sheet name for formulas

  # --- column positions by key ---
  $pos = @{}; for ($c = 0; $c -lt $layout.Count; $c++) { $pos[$layout[$c].key] = $c + 1 }
  $statusCol = ColLetter $pos['status']; $priorityCol = ColLetter $pos['priority']; $sectionCol = ColLetter $pos['section']; $idCol = ColLetter $pos['id']
  $rows = $items.Count + 1

  # --- main sheet ---
  $cells = New-Object 'object[,]' $rows, $layout.Count
  for ($c = 0; $c -lt $layout.Count; $c++) { $cells[0, $c] = $layout[$c].title }
  for ($i = 0; $i -lt $items.Count; $i++) {
    for ($c = 0; $c -lt $layout.Count; $c++) {
      $value = $items[$i].($layout[$c].key)
      $cells[($i + 1), $c] = $(if ($null -ne $value) { [string]$value } else { '' })
    }
  }
  $all = $ws.Range($ws.Cells.Item(1, 1), $ws.Cells.Item($rows, $layout.Count))
  $all.Value2 = $cells
  $all.Font.Name = 'Calibri'; $all.Font.Size = 11; $all.WrapText = $true; $all.VerticalAlignment = -4160
  $all.Borders.LineStyle = 1; $all.Borders.Color = $grid
  for ($c = 0; $c -lt $layout.Count; $c++) { $ws.Columns.Item($c + 1).ColumnWidth = $layout[$c].width }
  $head = $ws.Range($ws.Cells.Item(1, 1), $ws.Cells.Item(1, $layout.Count))
  $head.Interior.Color = $brown; $head.Font.Color = $white; $head.Font.Bold = $true; $head.VerticalAlignment = -4108; $ws.Rows.Item(1).RowHeight = 24
  $ws.Range($ws.Cells.Item(2, 1), $ws.Cells.Item($rows, $layout.Count)).Interior.Color = $cream
  for ($c = 0; $c -lt $layout.Count; $c++) { if ($layout[$c].input) { $ws.Range($ws.Cells.Item(2, $c + 1), $ws.Cells.Item($rows, $c + 1)).Interior.Color = $inputFill } }
  $ws.Range($ws.Cells.Item(2, 1), $ws.Cells.Item($rows, 1)).Font.Bold = $true
  for ($i = 0; $i -lt $items.Count; $i++) {
    if ($items[$i].priority -eq 'Blokir') { $cell = $ws.Cells.Item($i + 2, $pos['priority']); $cell.Interior.Color = $block; $cell.Font.Bold = $true }
  }
  $status = $ws.Range($ws.Cells.Item(2, $pos['status']), $ws.Cells.Item($rows, $pos['status']))
  $status.Validation.Delete()
  [void]$status.Validation.Add(3, 1, 1, 'Belum dijawab,Dijawab sebagian,Setuju usulan,Dijawab,Ditunda')
  $status.Validation.ErrorMessage = 'Pilih salah satu: Belum dijawab, Dijawab sebagian, Setuju usulan, Dijawab, Ditunda.'
  $rules = @(@('Dijawab sebagian', (Rgb 255 242 204)), @('Setuju usulan', (Rgb 226 239 218)), @('Dijawab', (Rgb 198 224 180)), @('Ditunda', (Rgb 217 217 217)))
  foreach ($rule in $rules) { $fc = $status.FormatConditions.Add(1, 3, ('="' + $rule[0] + '"')); $fc.Interior.Color = $rule[1] }
  [void]$ws.Range($ws.Cells.Item(1, 1), $ws.Cells.Item($rows, $layout.Count)).AutoFilter()
  [void]$ws.Rows.AutoFit()
  # The app window is hidden, so ActiveWindow is not reliable; use the workbook's own window.
  $ws.Activate(); $win = $wb.Windows.Item(1); $win.FreezePanes = $false; $win.SplitColumn = 1; $win.SplitRow = 1; $win.FreezePanes = $true
  $ws.PageSetup.Orientation = 2; $ws.PageSetup.Zoom = $false; $ws.PageSetup.FitToPagesWide = 1; $ws.PageSetup.FitToPagesTall = $false; $ws.PageSetup.PrintTitleRows = '$1:$1'

  # --- Ringkasan (live formulas over the main sheet) ---
  $statusRange = ($q + '!' + $statusCol + '2:' + $statusCol + $rows); $priorityRange = ($q + '!' + $priorityCol + '2:' + $priorityCol + $rows)
  $sectionRange = ($q + '!' + $sectionCol + '2:' + $sectionCol + $rows); $idRange = ($q + '!' + $idCol + '2:' + $idCol + $rows)
  $sum.Range('A1').Value2 = $data.title; $sum.Range('A1').Font.Size = 16; $sum.Range('A1').Font.Bold = $true; $sum.Range('A1').Font.Color = $brown
  $sum.Range('A2').Value2 = ('Sumber: ' + $data.source + ' · angka di bawah dihitung otomatis dari sheet ' + $data.sheetName + '.'); $sum.Range('A2').Font.Italic = $true
  $sum.Range('A4').Value2 = 'Status'; $sum.Range('B4').Value2 = 'Jumlah'
  $stat = @(@('Total pertanyaan', ('=COUNTA(' + $idRange + ')')),
            @('Belum dijawab', ('=COUNTIF(' + $statusRange + ',"Belum dijawab")')),
            @('Dijawab sebagian', ('=COUNTIF(' + $statusRange + ',"Dijawab sebagian")')),
            @('Setuju usulan', ('=COUNTIF(' + $statusRange + ',"Setuju usulan")')),
            @('Dijawab', ('=COUNTIF(' + $statusRange + ',"Dijawab")')),
            @('Ditunda', ('=COUNTIF(' + $statusRange + ',"Ditunda")')),
            @('Pertanyaan blokir', ('=COUNTIF(' + $priorityRange + ',"Blokir")')),
            @('Blokir yang belum tuntas (belum dijawab atau sebagian)', ('=COUNTIFS(' + $priorityRange + ',"Blokir",' + $statusRange + ',"Belum dijawab")+COUNTIFS(' + $priorityRange + ',"Blokir",' + $statusRange + ',"Dijawab sebagian")')))
  for ($i = 0; $i -lt $stat.Count; $i++) { $sum.Cells.Item(5 + $i, 1).Value2 = $stat[$i][0]; $sum.Cells.Item(5 + $i, 2).Formula = $stat[$i][1] }
  $lastStat = 4 + $stat.Count; $secHead = $lastStat + 2
  $sum.Range('A' + $secHead).Value2 = 'Bagian'; $sum.Range('B' + $secHead).Value2 = 'Pertanyaan'; $sum.Range('C' + $secHead).Value2 = 'Blokir'; $sum.Range('D' + $secHead).Value2 = 'Belum tuntas'
  $sections = @($items | ForEach-Object { $_.section } | Select-Object -Unique)
  for ($i = 0; $i -lt $sections.Count; $i++) {
    $r = $secHead + 1 + $i
    $sum.Cells.Item($r, 1).Value2 = $sections[$i]
    $sum.Cells.Item($r, 2).Formula = ('=COUNTIF(' + $sectionRange + ',A' + $r + ')')
    $sum.Cells.Item($r, 3).Formula = ('=COUNTIFS(' + $sectionRange + ',A' + $r + ',' + $priorityRange + ',"Blokir")')
    $sum.Cells.Item($r, 4).Formula = ('=COUNTIFS(' + $sectionRange + ',A' + $r + ',' + $statusRange + ',"Belum dijawab")+COUNTIFS(' + $sectionRange + ',A' + $r + ',' + $statusRange + ',"Dijawab sebagian")')
  }
  $lastSection = $secHead + $sections.Count
  $sum.Range('A' + ($lastSection + 2)).Value2 = 'Cara mengisi'; $sum.Range('A' + ($lastSection + 2)).Font.Bold = $true
  $how = @('1. Isi kolom Jawaban (kuning). Bila setuju dengan usulan bawaan, cukup ubah Status menjadi "Setuju usulan".',
           '2. "Dijawab sebagian" berarti sebagian sudah dijawab; bagian yang tersisa tertulis di kolom "Yang masih perlu dijawab" atau pada akhir kolom Jawaban ("Sisa: ...").',
           '3. Pertanyaan berstatus Blokir menahan pekerjaan berikutnya; jawab yang itu lebih dulu (lihat sheet Urutan menjawab).',
           '4. Bila tidak dijawab, usulan bawaan dipakai dan ditandai sebagai asumsi.')
  for ($i = 0; $i -lt $how.Count; $i++) { $sum.Range('A' + ($lastSection + 3 + $i)).Value2 = $how[$i] }
  foreach ($rng in @('A4:B4', ('A' + $secHead + ':D' + $secHead))) { $h = $sum.Range($rng); $h.Interior.Color = $brown; $h.Font.Color = $white; $h.Font.Bold = $true }
  $sum.Range('A5:B' + $lastStat).Borders.LineStyle = 1; $sum.Range('A5:B' + $lastStat).Borders.Color = $grid
  $sum.Range('A' + ($secHead + 1) + ':D' + $lastSection).Borders.LineStyle = 1; $sum.Range('A' + ($secHead + 1) + ':D' + $lastSection).Borders.Color = $grid
  $sum.Columns.Item(1).ColumnWidth = 52; foreach ($c in 2..4) { $sum.Columns.Item($c).ColumnWidth = 16 }

  # --- Urutan menjawab ---
  $ord.Range('A1').Value2 = 'Urutan yang disarankan'; $ord.Range('A1').Font.Size = 16; $ord.Range('A1').Font.Bold = $true; $ord.Range('A1').Font.Color = $brown
  $ord.Range('A3').Value2 = 'Langkah'; $ord.Range('B3').Value2 = 'Pertanyaan yang dijawab'
  $steps = @($data.order)
  for ($i = 0; $i -lt $steps.Count; $i++) { $ord.Cells.Item(4 + $i, 1).Value2 = $i + 1; $ord.Cells.Item(4 + $i, 2).Value2 = $steps[$i] }
  $oh = $ord.Range('A3:B3'); $oh.Interior.Color = $brown; $oh.Font.Color = $white; $oh.Font.Bold = $true
  $ord.Columns.Item(1).ColumnWidth = 10; $ord.Columns.Item(2).ColumnWidth = 110
  $ob = $ord.Range('A4:B' + (3 + $steps.Count)); $ob.WrapText = $true; $ob.VerticalAlignment = -4160; $ob.Borders.LineStyle = 1; $ob.Borders.Color = $grid
  [void]$ord.Rows.AutoFit()

  $ws.Activate(); $ws.Range('A1').Select() | Out-Null
  $xl.Calculate()
  if (Test-Path -LiteralPath $OutPath) { Remove-Item -LiteralPath $OutPath -Force }
  $wb.SaveAs($OutPath, 51)
  $result = [ordered]@{ file = (Split-Path -Leaf $OutPath); total = $sum.Range('B5').Value2; belumDijawab = $sum.Range('B6').Value2; sebagian = $sum.Range('B7').Value2; blokir = $sum.Range('B11').Value2; blokirBelumTuntas = $sum.Range('B12').Value2; sections = $sections.Count }
  Write-Output ('EXCEL_CHECK ' + ($result | ConvertTo-Json -Compress))
}
catch {
  Write-Output ('GAGAL di baris ' + $_.InvocationInfo.ScriptLineNumber + ': ' + $_.InvocationInfo.Line.Trim())
  throw
}
finally {
  if ($wb) { $wb.Close($false) }
  $xl.Quit()
  [void][Runtime.InteropServices.Marshal]::ReleaseComObject($xl)
  [GC]::Collect(); [GC]::WaitForPendingFinalizers()
}
