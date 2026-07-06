import { Request, Response } from 'express';
import prisma from '../prisma.js';

export const getProducts = async (req: Request, res: Response) => {
  try {
    const products = await prisma.product.findMany();
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch products' });
  }
};

export const createProduct = async (req: Request, res: Response) => {
  try {
    const { name, sku, description, color, length, thickness, material, price, costPrice, stockQuantity } = req.body;

    const product = await prisma.product.create({
      data: {
        name,
        sku,
        description,
        color,
        length: length ? parseFloat(length) : null,
        thickness: thickness ? parseFloat(thickness) : null,
        material,
        price: parseFloat(price),
        costPrice: costPrice ? parseFloat(costPrice) : null,
        stockQuantity: stockQuantity ? parseInt(stockQuantity) : 0,
      },
    });

    res.status(201).json(product);
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ error: 'Failed to create product' });
  }
};

export const updateProduct = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const { id } = req.params;
    const data = req.body;

    // Convert necessary fields
    if (data.price) data.price = parseFloat(data.price);
    if (data.costPrice) data.costPrice = parseFloat(data.costPrice);
    if (data.length) data.length = parseFloat(data.length);
    if (data.thickness) data.thickness = parseFloat(data.thickness);
    if (data.stockQuantity) data.stockQuantity = parseInt(data.stockQuantity);

    const product = await prisma.product.update({
      where: { id },
      data,
    });

    res.json(product);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update product' });
  }
};

export const deleteProduct = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.product.delete({ where: { id } });
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete product' });
  }
};