-- Add new columns to products table for enhanced product display
ALTER TABLE products
ADD COLUMN description TEXT,
ADD COLUMN price NUMERIC(12,0),
ADD COLUMN original_price NUMERIC(12,0),
ADD COLUMN button_text TEXT DEFAULT 'BELI',
ADD COLUMN button_color TEXT DEFAULT 'green',
ADD COLUMN button_icon TEXT DEFAULT 'ShoppingCart';