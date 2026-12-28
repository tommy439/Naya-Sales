
const { readDB, writeDB } = require("../config/database");

// getproducts function to retrieve products based on query parameters
async function getProducts(req, res) {
    try {
        const db = await readDB();

        const {
            search,
            category,
            minPrice,
            maxPrice,
            page = 1,
            limit = 20
        } = req.query;

        let products = db.products.filter(function (product) {
            return product.status === "approved";
        });

        // Search products
        if (search) {
            const keyword = search.toLowerCase();

            products = products.filter(function (product) {
                return (
                    product.name?.toLowerCase().includes(keyword) ||
                    product.description?.toLowerCase().includes(keyword) ||
                    product.category?.toLowerCase().includes(keyword) ||
                    product.brand?.toLowerCase().includes(keyword)
                );
            });
        }

        // Filter by category
        if (category) {
            products = products.filter(function (product) {
                return product.category?.toLowerCase() === category.toLowerCase();
            });
        }

        // Filter by minimum price
        if (minPrice !== undefined) {
            products = products.filter(function (product) {
                return product.price >= Number(minPrice);
            });
        }

        // Filter by maximum price
        if (maxPrice !== undefined) {
            products = products.filter(function (product) {
                return product.price <= Number(maxPrice);
            });
        }

        // Pagination
        const currentPage = Math.max(1, Number(page) || 1);
        const pageLimit = Math.min(100, Math.max(1, Number(limit) || 20));

        const totalProducts = products.length;
        const startIndex = (currentPage - 1) * pageLimit;

        const results = products.slice(
            startIndex,
            startIndex + pageLimit
        );

        res.status(200).json({
            success: true,
            totalProducts: totalProducts,
            currentPage: currentPage,
            totalPages: Math.ceil(totalProducts / pageLimit),
            products: results
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to search products"
        });
    }
}

// Add a new product


// Add a new product securely
async function addProduct(req, res) {
    try {
        const db = await readDB();

        const {
            name,
            description,
            category,
            price,
            stock,
            brand
        } = req.body;

        // Get seller ID from verified login token
        const sellerId = req.user.id;

        // Confirm seller still exists and is approved
        const seller = db.sellers.find(function (item) {
            return item.id === sellerId;
        });

        if (!seller || seller.status !== "approved") {
            return res.status(403).json({
                success: false,
                message: "Only approved sellers can add products."
            });
        }

        if (!name || !category || price === undefined || stock === undefined) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields."
            });
        }

        if (!Number.isFinite(Number(price)) || Number(price) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid product price."
            });
        }

        if (!Number.isFinite(Number(stock)) || Number(stock) < 0) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid stock quantity."
            });
        }

        const newProduct = {
            id: "product_" + Date.now(),
            name,
            description: description || "",
            category,
            brand: brand || "",
            price: Number(price),
            image: req.file
                ? `/uploads/${req.file.filename}`
                : "",
            stock: Number(stock),
            sellerId: sellerId,
            status: "pending",
            createdAt: new Date().toISOString()
        };

        db.products.push(newProduct);

        await writeDB(db);

        res.status(201).json({
            success: true,
            message: "Product submitted for admin approval.",
            product: newProduct
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to add product."
        });
    }
}

// Get products belonging to the logged-in seller
async function getMyProducts(req, res) {
    try {
        const db = await readDB();

        const sellerId = req.user.id;

        const products = db.products.filter(function (product) {
            return product.sellerId === sellerId;
        });

        res.status(200).json({
            success: true,
            totalProducts: products.length,
            products: products
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to retrieve your products."
        });
    }
}

module.exports = {
    getProducts,
    addProduct,
    getMyProducts
};
