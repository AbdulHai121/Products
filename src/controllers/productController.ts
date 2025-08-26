import { Request, Response } from 'express';
import { prisma } from '../db';
import { Product } from '../types';

export const addProduct = async (req: Request, res: Response) => {
  const { name, category, description, price, images }: Product = req.body;

  if (!name || !category || !description || !price) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    const product = await prisma.product.create({
      data: {
        id: require('crypto').randomUUID(),
        name,
        category,
        description,
        price,
        images: images || [],
      },
    });
    res.status(201).json({ message: 'Product added', id: product.id });
  } catch (error) {
    res.status(500).json({ error: 'Database error', details: (error as Error).message });
  }
};

export const updateProduct = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { name, category, description, price, images }: Partial<Product> = req.body;

  try {
    const data: Partial<Product> = {};
    if (name) data.name = name;
    if (category) data.category = category;
    if (description) data.description = description;
    if (price) data.price = price;
    if (images) data.images = images;

    if (Object.keys(data).length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    const product = await prisma.product.update({
      where: { id },
      data,
    });
    res.json({ message: 'Product updated' });
  } catch (error) {
    if ((error as any).code === 'P2025') {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.status(500).json({ error: 'Database error', details: (error as Error).message });
  }
};

export const removeProduct = async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    await prisma.product.delete({
      where: { id },
    });
    res.json({ message: 'Product removed' });
  } catch (error) {
    if ((error as any).code === 'P2025') {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.status(500).json({ error: 'Database error', details: (error as Error).message });
  }
};

export const searchProductsByCategory = async (req: Request, res: Response) => {
  const { category, name, limit = '10', skip = '0' } = req.query;

  try {
    const where: any = {};
    if (category) {
      if (!['Laptops', 'Desktops', 'Accessories'].includes(category as string)) {
        return res.status(400).json({ error: 'Invalid category' });
      }
      where.category = category;
    }
    if (name) {
      where.name = { contains: name as string };
    }

    const products = await prisma.product.findMany({
      where,
      take: parseInt(limit as string),
      skip: parseInt(skip as string),
    });

    res.json(products);
  } catch (error) {
    res.status(500).json({ error: 'Database error', details: (error as Error).message });
  }
};