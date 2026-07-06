import { Request, Response } from 'express';
import prisma from '../prisma.js';
import { Parser } from 'json2csv';
import csvParser from 'csv-parser';
import stream from 'stream';

export const exportInventory = async (req: Request, res: Response) => {
  try {
    const products = await prisma.product.findMany({
      select: {
        sku: true,
        name: true,
        color: true,
        length: true,
        thickness: true,
        price: true,
        stockQuantity: true,
      }
    });

    const json2csvParser = new Parser();
    const csv = json2csvParser.parse(products);

    res.header('Content-Type', 'text/csv');
    res.attachment(`inventory-${new Date().toISOString().split('T')[0]}.csv`);
    return res.send(csv);
  } catch (error) {
    console.error('Export error:', error);
    res.status(500).json({ error: 'Failed to export inventory' });
  }
};

export const importInventory = async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No CSV file uploaded' });
    }

    const results: any[] = [];
    const bufferStream = new stream.PassThrough();
    bufferStream.end(req.file.buffer);

    bufferStream
      .pipe(csvParser())
      .on('data', (data) => results.push(data))
      .on('end', async () => {
        let importedCount = 0;

        for (const row of results) {
          if (!row.sku || !row.name || !row.price) continue; // Skip invalid rows

          await prisma.product.upsert({
            where: { sku: row.sku },
            update: {
              name: row.name,
              color: row.color || null,
              length: row.length ? parseFloat(row.length) : null,
              thickness: row.thickness ? parseFloat(row.thickness) : null,
              price: parseFloat(row.price),
              stockQuantity: row.stockQuantity ? parseInt(row.stockQuantity) : 0,
            },
            create: {
              sku: row.sku,
              name: row.name,
              color: row.color || null,
              length: row.length ? parseFloat(row.length) : null,
              thickness: row.thickness ? parseFloat(row.thickness) : null,
              price: parseFloat(row.price),
              stockQuantity: row.stockQuantity ? parseInt(row.stockQuantity) : 0,
            }
          });
          importedCount++;
        }

        res.json({ message: `Successfully imported/updated ${importedCount} products.` });
      });

  } catch (error) {
    console.error('Import error:', error);
    res.status(500).json({ error: 'Failed to import inventory' });
  }
};