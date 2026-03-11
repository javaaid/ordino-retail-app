import express from "express";
import { createServer as createViteServer } from "vite";
import db from "./db.ts";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/products", (req, res) => {
    const products = db.prepare(`
      SELECT p.*, c.name as category 
      FROM products p 
      JOIN categories c ON p.category_id = c.id
    `).all();
    res.json(products);
  });

  app.post("/api/products", (req, res) => {
    const { 
      name, category_id, price, unit, image, barcode, stock, critical_threshold,
      is_active, is_service, expiry_date, vat_rate, cost_price, markup, age_restriction
    } = req.body;
    try {
      const stmt = db.prepare(`
        INSERT INTO products (
          name, category_id, price, unit, image, barcode, stock, critical_threshold,
          is_active, is_service, expiry_date, vat_rate, cost_price, markup, age_restriction
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      const result = stmt.run(
        name, category_id, price, unit, image, barcode, stock, critical_threshold || 10,
        is_active ?? 1, is_service ?? 0, expiry_date || null, vat_rate ?? 15.0, 
        cost_price ?? 0, markup ?? 0, age_restriction ?? 0
      );
      res.json({ success: true, id: result.lastInsertRowid });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.put("/api/products/:id", (req, res) => {
    const { 
      name, category_id, price, unit, image, barcode, stock, critical_threshold,
      is_active, is_service, expiry_date, vat_rate, cost_price, markup, age_restriction
    } = req.body;
    try {
      const stmt = db.prepare(`
        UPDATE products 
        SET name = ?, category_id = ?, price = ?, unit = ?, image = ?, barcode = ?, stock = ?, critical_threshold = ?,
            is_active = ?, is_service = ?, expiry_date = ?, vat_rate = ?, cost_price = ?, markup = ?, age_restriction = ?
        WHERE id = ?
      `);
      stmt.run(
        name, category_id, price, unit, image, barcode, stock, critical_threshold || 10,
        is_active ?? 1, is_service ?? 0, expiry_date || null, vat_rate ?? 15.0, 
        cost_price ?? 0, markup ?? 0, age_restriction ?? 0,
        req.params.id
      );
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.post("/api/products/bulk-update", (req, res) => {
    const { ids, updates } = req.body;
    try {
      const fields = Object.keys(updates);
      const values = Object.values(updates);
      const setClause = fields.map(f => `${f} = ?`).join(', ');
      
      const stmt = db.prepare(`UPDATE products SET ${setClause} WHERE id IN (${ids.map(() => '?').join(',')})`);
      stmt.run(...values, ...ids);
      
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.post("/api/products/bulk-delete", (req, res) => {
    const { ids } = req.body;
    try {
      const stmt = db.prepare(`DELETE FROM products WHERE id IN (${ids.map(() => '?').join(',')})`);
      stmt.run(...ids);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.delete("/api/products/:id", (req, res) => {
    try {
      const stmt = db.prepare('DELETE FROM products WHERE id = ?');
      stmt.run(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.get("/api/settings", (req, res) => {
    const settings = db.prepare('SELECT * FROM settings').all();
    const config: any = {};
    settings.forEach((s: any) => {
      const key = s.key.replace(/_([a-z])/g, (g) => g[1].toUpperCase());
      config[key] = s.value;
    });
    res.json(config);
  });

  app.post("/api/settings", (req, res) => {
    const updates = req.body;
    try {
      const stmt = db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)');
      Object.entries(updates).forEach(([key, value]) => {
        const dbKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
        stmt.run(dbKey, String(value));
      });
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Branch Management Endpoints
  app.get("/api/branches", (req, res) => {
    try {
      const branches = db.prepare('SELECT * FROM branches').all();
      res.json(branches);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/branches", (req, res) => {
    const { name, building_number, street_name, district, city, postal_code, cr_number, phone, email } = req.body;
    try {
      const stmt = db.prepare(`
        INSERT INTO branches (name, building_number, street_name, district, city, postal_code, cr_number, phone, email)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      const result = stmt.run(name, building_number, street_name, district, city, postal_code, cr_number, phone, email);
      res.json({ success: true, id: result.lastInsertRowid });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.put("/api/branches/:id", (req, res) => {
    const { name, building_number, street_name, district, city, postal_code, cr_number, phone, email, is_active } = req.body;
    try {
      const stmt = db.prepare(`
        UPDATE branches SET 
          name = ?, building_number = ?, street_name = ?, district = ?, city = ?, 
          postal_code = ?, cr_number = ?, phone = ?, email = ?, is_active = ?
        WHERE id = ?
      `);
      stmt.run(name, building_number, street_name, district, city, postal_code, cr_number, phone, email, is_active ? 1 : 0, req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.delete("/api/branches/:id", (req, res) => {
    try {
      const stmt = db.prepare('DELETE FROM branches WHERE id = ?');
      stmt.run(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.post("/api/sales", (req, res) => {
    const { total, vat, discount, paymentMethod, items, invoiceNumber, customer } = req.body;
    
    const transaction = db.transaction(() => {
      const saleStmt = db.prepare(`
        INSERT INTO sales (total, vat, discount, payment_method, invoice_number, customer) 
        VALUES (?, ?, ?, ?, ?, ?)
      `);
      const saleResult = saleStmt.run(total, vat, discount || 0, paymentMethod, invoiceNumber, customer || 'Walk-in Customer');
      const saleId = saleResult.lastInsertRowid;

      const itemStmt = db.prepare(`
        INSERT INTO sale_items (sale_id, product_id, quantity, price) 
        VALUES (?, ?, ?, ?)
      `);
      const updateStockStmt = db.prepare(`
        UPDATE products SET stock = stock - ? WHERE id = ? AND is_service = 0
      `);

      for (const item of items) {
        itemStmt.run(saleId, item.id, item.quantity, item.price);
        // Only update stock if it's not a service
        updateStockStmt.run(item.quantity, item.id);
      }

      // Award Loyalty Points: 1 point per 10 SAR
      if (customer && customer !== 'Walk-in Customer') {
        const pointsToAward = Math.floor(total / 10);
        if (pointsToAward > 0) {
          db.prepare('UPDATE customers SET loyalty_points = loyalty_points + ? WHERE name = ?').run(pointsToAward, customer);
        }
      }

      return saleId;
    });

    try {
      const saleId = transaction();
      res.json({ success: true, saleId });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // ZATCA QR Code Generation Helper (TLV Encoding)
  app.post("/api/zatca/qr", (req, res) => {
    try {
      const { sellerName, vatNumber, timestamp, total, vatTotal } = req.body;

      if (!sellerName || !vatNumber || !timestamp || !total || !vatTotal) {
        return res.status(400).json({ error: "Missing required fields for ZATCA QR" });
      }

      const getTLV = (tag: number, value: string) => {
        const tagBuf = Buffer.from([tag]);
        const valBuf = Buffer.from(value);
        const lenBuf = Buffer.from([valBuf.length]);
        return Buffer.concat([tagBuf, lenBuf, valBuf]);
      };

      const tlvData = Buffer.concat([
        getTLV(1, sellerName),
        getTLV(2, vatNumber),
        getTLV(3, timestamp),
        getTLV(4, total.toString()),
        getTLV(5, vatTotal.toString()),
      ]);

      const qrBase64 = tlvData.toString('base64');
      res.json({ qrCode: qrBase64 });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/categories", (req, res) => {
    const categories = db.prepare('SELECT * FROM categories').all();
    res.json(categories);
  });

  app.post("/api/categories", (req, res) => {
    const { name } = req.body;
    try {
      const result = db.prepare('INSERT INTO categories (name) VALUES (?)').run(name);
      res.json({ id: result.lastInsertRowid, name });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.put("/api/categories/:id", (req, res) => {
    const { id } = req.params;
    const { name } = req.body;
    try {
      db.prepare('UPDATE categories SET name = ? WHERE id = ?').run(name, id);
      res.json({ id: Number(id), name });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.delete("/api/categories/:id", (req, res) => {
    const { id } = req.params;
    try {
      // Check if products are using this category
      const products = db.prepare('SELECT COUNT(*) as count FROM products WHERE category_id = ?').get() as { count: number };
      if (products.count > 0) {
        return res.status(400).json({ error: "Cannot delete category that is assigned to products" });
      }
      db.prepare('DELETE FROM categories WHERE id = ?').run(id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Expense Management Endpoints
  app.get("/api/expense-categories", (req, res) => {
    try {
      const categories = db.prepare('SELECT * FROM expense_categories').all();
      res.json(categories);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/expense-categories", (req, res) => {
    const { name } = req.body;
    try {
      const result = db.prepare('INSERT INTO expense_categories (name) VALUES (?)').run(name);
      res.json({ id: result.lastInsertRowid, name });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.put("/api/expense-categories/:id", (req, res) => {
    const { id } = req.params;
    const { name } = req.body;
    try {
      db.prepare('UPDATE expense_categories SET name = ? WHERE id = ?').run(name, id);
      res.json({ id: Number(id), name });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.delete("/api/expense-categories/:id", (req, res) => {
    const { id } = req.params;
    try {
      const expenses = db.prepare('SELECT COUNT(*) as count FROM expenses WHERE category_id = ?').get() as { count: number };
      if (expenses.count > 0) {
        return res.status(400).json({ error: "Cannot delete category that is assigned to expenses" });
      }
      db.prepare('DELETE FROM expense_categories WHERE id = ?').run(id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.get("/api/expenses", (req, res) => {
    try {
      const expenses = db.prepare(`
        SELECT e.*, ec.name as category_name 
        FROM expenses e 
        JOIN expense_categories ec ON e.category_id = ec.id
        ORDER BY e.date DESC
      `).all();
      res.json(expenses);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/expenses", (req, res) => {
    const { category_id, amount, description, date, payment_method, reference_number } = req.body;
    try {
      const stmt = db.prepare(`
        INSERT INTO expenses (category_id, amount, description, date, payment_method, reference_number)
        VALUES (?, ?, ?, ?, ?, ?)
      `);
      const result = stmt.run(category_id, amount, description, date || new Date().toISOString(), payment_method, reference_number);
      res.json({ success: true, id: result.lastInsertRowid });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.put("/api/expenses/:id", (req, res) => {
    const { category_id, amount, description, date, payment_method, reference_number } = req.body;
    try {
      const stmt = db.prepare(`
        UPDATE expenses 
        SET category_id = ?, amount = ?, description = ?, date = ?, payment_method = ?, reference_number = ?
        WHERE id = ?
      `);
      stmt.run(category_id, amount, description, date, payment_method, reference_number, req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.delete("/api/expenses/:id", (req, res) => {
    try {
      db.prepare('DELETE FROM expenses WHERE id = ?').run(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.get("/api/reports/expenses", (req, res) => {
    const { startDate, endDate } = req.query;
    let query = `
      SELECT 
        ec.name as category,
        SUM(e.amount) as total
      FROM expenses e
      JOIN expense_categories ec ON e.category_id = ec.id
      WHERE 1=1
    `;
    const params: any[] = [];

    if (startDate) {
      query += ` AND e.date >= ?`;
      params.push(startDate);
    }
    if (endDate) {
      query += ` AND e.date <= ?`;
      params.push(endDate + ' 23:59:59');
    }

    query += ` GROUP BY ec.id ORDER BY total DESC`;

    try {
      const data = db.prepare(query).all(...params);
      res.json(data);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/reports/sales", (req, res) => {
    const { startDate, endDate, categoryId } = req.query;
    let query = `
      SELECT 
        DATE(s.timestamp) as date,
        SUM(si.quantity * si.price) as revenue,
        COUNT(DISTINCT s.id) as orders
      FROM sales s
      JOIN sale_items si ON s.id = si.sale_id
      JOIN products p ON si.product_id = p.id
      WHERE 1=1
    `;
    const params: any[] = [];

    if (startDate) {
      query += ` AND s.timestamp >= ?`;
      params.push(startDate);
    }
    if (endDate) {
      query += ` AND s.timestamp <= ?`;
      params.push(endDate + ' 23:59:59');
    }
    if (categoryId && categoryId !== 'all') {
      query += ` AND p.category_id = ?`;
      params.push(categoryId);
    }

    query += ` GROUP BY DATE(s.timestamp) ORDER BY date ASC`;

    try {
      const data = db.prepare(query).all(...params);
      res.json(data);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/reports/inventory", (req, res) => {
    const { categoryId } = req.query;
    let query = `
      SELECT 
        p.id, p.name, p.stock, p.price, c.name as category
      FROM products p
      JOIN categories c ON p.category_id = c.id
      WHERE 1=1
    `;
    const params: any[] = [];

    if (categoryId && categoryId !== 'all') {
      query += ` AND p.category_id = ?`;
      params.push(categoryId);
    }

    query += ` ORDER BY p.stock ASC`;

    try {
      const data = db.prepare(query).all(...params);
      res.json(data);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/reports/analytics", (req, res) => {
    const { startDate, endDate } = req.query;
    let query = `
      SELECT 
        payment_method,
        COUNT(id) as count,
        SUM(total) as revenue,
        AVG(total) as average_order_value
      FROM sales
      WHERE 1=1
    `;
    const params: any[] = [];

    if (startDate) {
      query += ` AND timestamp >= ?`;
      params.push(startDate);
    }
    if (endDate) {
      query += ` AND timestamp <= ?`;
      params.push(endDate + ' 23:59:59');
    }

    query += ` GROUP BY payment_method`;

    try {
      const data = db.prepare(query).all(...params);
      
      // Also get top selling products
      let topProductsQuery = `
        SELECT 
          p.name,
          SUM(si.quantity) as total_quantity,
          SUM(si.quantity * si.price) as total_revenue
        FROM sale_items si
        JOIN sales s ON si.sale_id = s.id
        JOIN products p ON si.product_id = p.id
        WHERE 1=1
      `;
      const topProductsParams: any[] = [];

      if (startDate) {
        topProductsQuery += ` AND s.timestamp >= ?`;
        topProductsParams.push(startDate);
      }
      if (endDate) {
        topProductsQuery += ` AND s.timestamp <= ?`;
        topProductsParams.push(endDate + ' 23:59:59');
      }

      topProductsQuery += ` GROUP BY p.id ORDER BY total_quantity DESC LIMIT 5`;
      
      const topProducts = db.prepare(topProductsQuery).all(...topProductsParams);

      res.json({ paymentMethods: data, topProducts });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/sales/history", (req, res) => {
    try {
      const sales = db.prepare(`
        SELECT id, timestamp, total, vat, discount, payment_method, invoice_number, customer
        FROM sales
        ORDER BY timestamp DESC
        LIMIT 100
      `).all();
      res.json(sales);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/sales/:id", (req, res) => {
    try {
      const sale = db.prepare(`
        SELECT s.id, s.timestamp, s.total, s.vat, s.discount, s.payment_method, s.invoice_number, s.customer,
               c.phone as customer_phone, c.email as customer_email
        FROM sales s
        LEFT JOIN customers c ON s.customer = c.name
        WHERE s.id = ?
      `).get(req.params.id);

      if (!sale) {
        return res.status(404).json({ error: "Sale not found" });
      }

      const items = db.prepare(`
        SELECT si.id, si.quantity, si.price, p.name, p.unit
        FROM sale_items si
        JOIN products p ON si.product_id = p.id
        WHERE si.sale_id = ?
      `).all(req.params.id);

      res.json({ ...sale, items });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Customer Management Endpoints
  app.get("/api/customers", (req, res) => {
    const { search } = req.query;
    try {
      let customers;
      if (search) {
        const query = `
          SELECT * FROM customers 
          WHERE name LIKE ? 
          OR phone LIKE ? 
          OR vat_number LIKE ? 
          ORDER BY name ASC
        `;
        const searchTerm = `%${search}%`;
        customers = db.prepare(query).all(searchTerm, searchTerm, searchTerm);
      } else {
        customers = db.prepare('SELECT * FROM customers ORDER BY name ASC').all();
      }
      res.json(customers);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/customers", (req, res) => {
    const { 
      name, phone, email, category, vat_number, national_id, 
      building_number, street_name, district, city, postal_code, is_tax_exempt 
    } = req.body;
    try {
      const stmt = db.prepare(`
        INSERT INTO customers (
          name, phone, email, category, vat_number, national_id, 
          building_number, street_name, district, city, postal_code, is_tax_exempt
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      const result = stmt.run(
        name, phone, email, category || 'Individual', vat_number, national_id,
        building_number, street_name, district, city, postal_code, is_tax_exempt ? 1 : 0
      );
      res.json({ success: true, id: result.lastInsertRowid });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.put("/api/customers/:id", (req, res) => {
    const { 
      name, phone, email, category, vat_number, national_id, 
      building_number, street_name, district, city, postal_code, is_tax_exempt 
    } = req.body;
    try {
      const stmt = db.prepare(`
        UPDATE customers SET 
          name = ?, phone = ?, email = ?, category = ?, vat_number = ?, national_id = ?, 
          building_number = ?, street_name = ?, district = ?, city = ?, postal_code = ?, is_tax_exempt = ?
        WHERE id = ?
      `);
      stmt.run(
        name, phone, email, category, vat_number, national_id,
        building_number, street_name, district, city, postal_code, is_tax_exempt ? 1 : 0,
        req.params.id
      );
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.delete("/api/customers/:id", (req, res) => {
    try {
      const stmt = db.prepare('DELETE FROM customers WHERE id = ?');
      stmt.run(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.get("/api/customers/:id/sales", (req, res) => {
    try {
      // First get the customer name to filter sales
      const customer = db.prepare('SELECT name FROM customers WHERE id = ?').get(req.params.id) as { name: string } | undefined;
      if (!customer) {
        return res.status(404).json({ error: "Customer not found" });
      }

      const sales = db.prepare(`
        SELECT id, timestamp, total, vat, discount, payment_method, invoice_number, customer
        FROM sales
        WHERE customer = ?
        ORDER BY timestamp DESC
      `).all(customer.name);
      res.json(sales);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // User Management Endpoints
  app.get("/api/users", (req, res) => {
    try {
      const users = db.prepare('SELECT id, username, password, pin_code, role, full_name, created_at FROM users').all();
      res.json(users);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/customers/:id", (req, res) => {
    try {
      const customer = db.prepare('SELECT * FROM customers WHERE id = ?').get(req.params.id);
      if (!customer) return res.status(404).json({ error: "Customer not found" });
      res.json(customer);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/users", (req, res) => {
    const { username, password, pin_code, role, full_name } = req.body;
    try {
      const stmt = db.prepare('INSERT INTO users (username, password, pin_code, role, full_name) VALUES (?, ?, ?, ?, ?)');
      const result = stmt.run(username, password, pin_code, role, full_name);
      res.json({ success: true, id: result.lastInsertRowid });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.put("/api/users/:id", (req, res) => {
    const { username, password, pin_code, role, full_name } = req.body;
    try {
      let stmt;
      if (password) {
        stmt = db.prepare('UPDATE users SET username = ?, password = ?, pin_code = ?, role = ?, full_name = ? WHERE id = ?');
        stmt.run(username, password, pin_code, role, full_name, req.params.id);
      } else {
        stmt = db.prepare('UPDATE users SET username = ?, pin_code = ?, role = ?, full_name = ? WHERE id = ?');
        stmt.run(username, pin_code, role, full_name, req.params.id);
      }
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.delete("/api/users/:id", (req, res) => {
    try {
      const stmt = db.prepare('DELETE FROM users WHERE id = ?');
      stmt.run(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
