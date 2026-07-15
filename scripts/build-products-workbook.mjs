
import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { Workbook, SpreadsheetFile } from '@oai/artifact-tool';

const outputDir = new URL('../outputs/products/', import.meta.url);
await fs.mkdir(outputDir, { recursive: true });

const workbook = Workbook.create();
const products = workbook.worksheets.add('Ürünler');
const reservations = workbook.worksheets.add('Rezervasyonlar');

products.showGridLines = false;
products.getRange('A1:J1').values = [[
  'Ürün ID','Ürün Adı','Kategori','Açıklama','Fiyat','Görsel URL','Bedenler','Stok','Aktif','Güncelleme Tarihi'
]];
products.getRange('A2:J2').values = [[
  'URN-001','Dev Akademi Antrenman Tişörtü','Tekstil','Sarı-lacivert lisanslı antrenman tişörtü',750,'','XS,S,M,L,XL',25,true,new Date('2026-07-15')
]];
products.getRange('A1:J2').format.borders = { preset:'inside', style:'thin', color:'#D9DDE5' };
products.getRange('A1:J1').format = { fill:'#E8EAED', font:{bold:true,color:'#111827'}, rowHeight:28 };
products.getRange('E2:E200').format.numberFormat = '₺#,##0.00';
products.getRange('J2:J200').format.numberFormat = 'yyyy-mm-dd';
products.getRange('A1:J200').format.wrapText = true;
products.getRange('A1:J2').format.autofitColumns();
products.getRange('B:B').format.columnWidth = 26;
products.getRange('D:D').format.columnWidth = 38;
products.getRange('F:F').format.columnWidth = 38;
products.freezePanes.freezeRows(1);
products.tables.add('A1:J2', true, 'UrunlerTablosu').style = 'TableStyleLight1';

reservations.showGridLines = false;
reservations.getRange('A1:K1').values = [[
  'Rezervasyon ID','Tarih','Ürün ID','Ürün Adı','Ad Soyad','Takım','Beden','Adet','Teslim Salonu','Teslim Tarihi','Durum'
]];
reservations.getRange('A2:K2').values = [[
  'REZ-ORNEK','2026-07-15','URN-001','Dev Akademi Antrenman Tişörtü','Örnek Sporcu','Dev Ataşehir B','M',1,'Spor Salonu 1','2026-07-18','Bekliyor'
]];
reservations.getRange('A1:K1').format = { fill:'#E8EAED', font:{bold:true,color:'#111827'}, rowHeight:28 };
reservations.getRange('A1:K2').format.borders = { preset:'inside', style:'thin', color:'#D9DDE5' };
reservations.getRange('B2:B500').format.numberFormat = 'yyyy-mm-dd';
reservations.getRange('J2:J500').format.numberFormat = 'yyyy-mm-dd';
reservations.getRange('A1:K2').format.autofitColumns();
reservations.getRange('D:D').format.columnWidth = 28;
reservations.getRange('E:E').format.columnWidth = 22;
reservations.getRange('F:F').format.columnWidth = 22;
reservations.freezePanes.freezeRows(1);
reservations.tables.add('A1:K2', true, 'RezervasyonlarTablosu').style = 'TableStyleLight1';
reservations.getRange('I2:I500').dataValidation = { rule:{ type:'list', values:['Spor Salonu 1','Spor Salonu 2'] } };
reservations.getRange('K2:K500').dataValidation = { rule:{ type:'list', values:['Bekliyor','Hazır','Teslim Edildi','İptal'] } };

const check = await workbook.inspect({kind:'table',range:'Ürünler!A1:J5',include:'values,formulas',tableMaxRows:5,tableMaxCols:10});
console.log(check.ndjson);
const errors = await workbook.inspect({kind:'match',searchTerm:'#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A',options:{useRegex:true,maxResults:50},summary:'formula error scan'});
console.log(errors.ndjson);

for (const sheetName of ['Ürünler','Rezervasyonlar']) {
  const preview = await workbook.render({sheetName,autoCrop:'all',scale:1,format:'png'});
  await fs.writeFile(new URL(`${sheetName}.png`, outputDir), new Uint8Array(await preview.arrayBuffer()));
}

const file = await SpreadsheetFile.exportXlsx(workbook);
await file.save(fileURLToPath(new URL('Dev-Akademi-Lisansli-Urunler.xlsx', outputDir)));

