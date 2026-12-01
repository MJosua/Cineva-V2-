param([Parameter(Mandatory = $true)][string]$JsonPath, [Parameter(Mandatory = $true)][string]$OutPath)
# Builds the question workbook through Excel COM. Colours are BGR integers: R + G*256 + B*65536.
$ErrorActionPreference = 'Stop'
function Rgb([int]$r, [int]$g, [int]$b) { return $r + ($g * 256) + ($b * 65536) }
$brown = Rgb 72 51 38; $white = Rgb 255 255 255; $cream = Rgb 250 245 238; $input = Rgb 255 251 219; $block = Rgb 252 228 214; $grid = Rgb 214 203 190
$data = Get-Content -Raw -Encoding UTF8 -LiteralPath $JsonPath | ConvertFrom-Json
$questions = @($data.questions)
$xl = New-Object -ComObject Excel.Application
$xl.Visible = $false; $xl.DisplayAlerts = $false
$wb = $null
try {
  $wb = $xl.Workbooks.Add()
  while ($wb.Worksheets.Count -lt 3) { [void]$wb.Worksheets.Add([Type]::Missing, $wb.Worksheets.Item($wb.Worksheets.Count)) }
  $ws = $wb.Worksheets.Item(1); $ws.Name = 'Pertanyaan'
  $sum = $wb.Worksheets.Item(2); $sum.Name = 'Ringkasan'
  $ord = $wb.Worksheets.Item(3); $ord.Name = 'Urutan menjawab'

  # --- Pertanyaan ---
  $heads = 'No', 'Bagian', 'Prioritas', 'Pertanyaan', 'Mengapa penting', 'Usulan bawaan saya', 'Jawaban', 'Status', 'Catatan'
  $rows = $questions.Count + 1
  $cells = New-Object 'object[,]' $rows, $heads.Count
  for ($c = 0; $c -lt $heads.Count; $c++) { $cells[0, $c] = $heads[$c] }
  for ($i = 0; $i -lt $questions.Count; $i++) {
    $q = $questions[$i]; $r = $i + 1
    $cells[$r, 0] = $q.id; $cells[$r, 1] = $q.section; $cells[$r, 2] = $(if ($q.blocker) { 'Blokir' } else { 'Biasa' })
    $cells[$r, 3] = $q.question; $cells[$r, 4] = $q.why; $cells[$r, 5] = $q.fallback
    $cells[$r, 6] = $(if ($q.answer) { $q.answer } else { '' }); $cells[$r, 7] = 'Belum dijawab'; $cells[$r, 8] = ''
  }
  $all = $ws.Range($ws.Cells.Item(1, 1), $ws.Cells.Item($rows, $heads.Count))
  $all.Value2 = $cells
  $all.Font.Name = 'Calibri'; $all.Font.Size = 11
  $all.WrapText = $true; $all.VerticalAlignment = -4160   # xlTop
  $all.Borders.LineStyle = 1; $all.Borders.Color = $grid
  $widths = 7, 26, 11, 52, 38, 38, 46, 16, 30
  for ($c = 0; $c -lt $widths.Count; $c++) { $ws.Columns.Item($c + 1).ColumnWidth = $widths[$c] }
  $head = $ws.Range($ws.Cells.Item(1, 1), $ws.Cells.Item(1, $heads.Count))
  $head.Interior.Color = $brown; $head.Font.Color = $white; $head.Font.Bold = $true; $head.VerticalAlignment = -4108; $ws.Rows.Item(1).RowHeight = 24
  $body = $ws.Range($ws.Cells.Item(2, 1), $ws.Cells.Item($rows, $heads.Count))
  $body.Interior.Color = $cream
  $ws.Range($ws.Cells.Item(2, 7), $ws.Cells.Item($rows, 7)).Interior.Color = $input        # answer column: where to type
  $ws.Range($ws.Cells.Item(2, 9), $ws.Cells.Item($rows, 9)).Interior.Color = $input
  $ws.Range($ws.Cells.Item(2, 1), $ws.Cells.Item($rows, 1)).Font.Bold = $true
  for ($i = 0; $i -lt $questions.Count; $i++) {
    if ($questions[$i].blocker) {
      $cell = $ws.Cells.Item($i + 2, 3); $cell.Interior.Color = $block; $cell.Font.Bold = $true
    }
  }
  $status = $ws.Range($ws.Cells.Item(2, 8), $ws.Cells.Item($rows, 8))
  $status.Validation.Delete()
  [void]$status.Validation.Add(3, 1, 1, 'Belum dijawab,Setuju usulan,Dijawab,Ditunda')
  $status.Validation.ErrorMessage = 'Pilih salah satu: Belum dijawab, Setuju usulan, Dijawab, Ditunda.'
  $rules = @(@('Setuju usulan', (Rgb 226 239 218)), @('Dijawab', (Rgb 198 224 180)), @('Ditunda', (Rgb 217 217 217)))
  foreach ($rule in $rules) { $fc = $status.FormatConditions.Add(1, 3, ('="' + $rule[0] + '"')); $fc.Interior.Color = $rule[1] }
  [void]$ws.Range($ws.Cells.Item(1, 1), $ws.Cells.Item($rows, $heads.Count)).AutoFilter()
  [void]$ws.Rows.AutoFit()
  # The app window is hidden, so ActiveWindow is not reliable; use the workbook's own window.
  $ws.Activate(); $win = $wb.Windows.Item(1); $win.FreezePanes = $false; $win.SplitColumn = 1; $win.SplitRow = 1; $win.FreezePanes = $true
  $ws.PageSetup.Orientation = 2; $ws.PageSetup.Zoom = $false; $ws.PageSetup.FitToPagesWide = 1; $ws.PageSetup.FitToPagesTall = $false; $ws.PageSetup.PrintTitleRows = '$1:$1'

  # --- Ringkasan (live formulas over the Pertanyaan sheet) ---
  $sum.Range('A1').Value2 = 'Pertanyaan terbuka: ringkasan'; $sum.Range('A1').Font.Size = 16; $sum.Range('A1').Font.Bold = $true; $sum.Range('A1').Font.Color = $brown
  $sum.Range('A2').Value2 = 'Sumber: ' + $data.source + ' · angka di bawah dihitung otomatis dari sheet Pertanyaan.'
  $sum.Range('A2').Font.Italic = $true
  $sum.Range('A4').Value2 = 'Status'; $sum.Range('B4').Value2 = 'Jumlah'
  # Parentheses matter: in PowerShell the comma binds tighter than +, so an unparenthesised concatenation would split the formula.
  $statusRange = 'Pertanyaan!H2:H' + $rows; $priorityRange = 'Pertanyaan!C2:C' + $rows
  $stat = @(@('Total pertanyaan', ('=COUNTA(Pertanyaan!A2:A' + $rows + ')')),
            @('Belum dijawab', ('=COUNTIF(' + $statusRange + ',"Belum dijawab")')),
            @('Setuju usulan', ('=COUNTIF(' + $statusRange + ',"Setuju usulan")')),
            @('Dijawab', ('=COUNTIF(' + $statusRange + ',"Dijawab")')),
            @('Ditunda', ('=COUNTIF(' + $statusRange + ',"Ditunda")')),
            @('Pertanyaan blokir', ('=COUNTIF(' + $priorityRange + ',"Blokir")')),
            @('Blokir yang belum dijawab', ('=COUNTIFS(' + $priorityRange + ',"Blokir",' + $statusRange + ',"Belum dijawab")')))
  for ($i = 0; $i -lt $stat.Count; $i++) { $sum.Cells.Item(5 + $i, 1).Value2 = $stat[$i][0]; $sum.Cells.Item(5 + $i, 2).Formula = $stat[$i][1] }
  $sum.Range('A13').Value2 = 'Bagian'; $sum.Range('B13').Value2 = 'Pertanyaan'; $sum.Range('C13').Value2 = 'Blokir'; $sum.Range('D13').Value2 = 'Belum dijawab'
  $sections = @($questions | ForEach-Object { $_.section } | Select-Object -Unique)
  for ($i = 0; $i -lt $sections.Count; $i++) {
    $r = 14 + $i; $name = $sections[$i]
    $sum.Cells.Item($r, 1).Value2 = $name
    $sum.Cells.Item($r, 2).Formula = '=COUNTIF(Pertanyaan!B2:B' + $rows + ',A' + $r + ')'
    $sum.Cells.Item($r, 3).Formula = '=COUNTIFS(Pertanyaan!B2:B' + $rows + ',A' + $r + ',Pertanyaan!C2:C' + $rows + ',"Blokir")'
    $sum.Cells.Item($r, 4).Formula = '=COUNTIFS(Pertanyaan!B2:B' + $rows + ',A' + $r + ',Pertanyaan!H2:H' + $rows + ',"Belum dijawab")'
  }
  $lastSection = 13 + $sections.Count
  $sum.Range('A' + ($lastSection + 2)).Value2 = 'Cara mengisi'; $sum.Range('A' + ($lastSection + 2)).Font.Bold = $true
  $how = @('1. Buka sheet Pertanyaan dan isi kolom Jawaban (kuning). Bila setuju dengan usulan bawaan, cukup ubah Status menjadi "Setuju usulan".',
           '2. Pertanyaan berstatus Blokir menahan pekerjaan berikutnya; jawab yang itu lebih dulu (lihat sheet Urutan menjawab).',
           '3. Bila tidak dijawab, usulan bawaan dipakai dan ditandai sebagai asumsi.')
  for ($i = 0; $i -lt $how.Count; $i++) { $sum.Range('A' + ($lastSection + 3 + $i)).Value2 = $how[$i] }
  foreach ($rng in @('A4:B4', 'A13:D13')) { $h = $sum.Range($rng); $h.Interior.Color = $brown; $h.Font.Color = $white; $h.Font.Bold = $true }
  $sum.Range('A5:B11').Borders.LineStyle = 1; $sum.Range('A5:B11').Borders.Color = $grid
  $sum.Range('A14:D' + $lastSection).Borders.LineStyle = 1; $sum.Range('A14:D' + $lastSection).Borders.Color = $grid
  $sum.Columns.Item(1).ColumnWidth = 44; foreach ($c in 2..4) { $sum.Columns.Item($c).ColumnWidth = 16 }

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
  $result = [ordered]@{ total = $sum.Range('B5').Value2; belumDijawab = $sum.Range('B6').Value2; blokir = $sum.Range('B10').Value2; blokirBelumDijawab = $sum.Range('B11').Value2; sections = $sections.Count }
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
