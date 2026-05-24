import Cart from "../models/Cart.js";

const getPopulatedCart = async (userId) => {
  return Cart.findOne({ userId }).populate("items.productId");
};

export const addToCart = async (req, res) => {
  try {
    const { userId, productId } = req.body;

    if (!userId || !productId) {
      return res.status(400).json({ message: "User ID and Product ID are required" });
    }

    let cart = await Cart.findOne({ userId });

    if (!cart) {
      cart = new Cart({ userId, items: [{ productId, quantity: 1 }] });
    } else {
      const item = cart.items.find((i) => i.productId.toString() === productId);
      if (item) {
        item.quantity += 1;
      } else {
        cart.items.push({ productId, quantity: 1 });
      }
    }

    await cart.save();
    const populatedCart = await getPopulatedCart(userId);

    res.json({ message: "Item added to cart", cart: populatedCart });
  } catch (error) {
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};

export const removeItem = async (req, res) => {
  try {
    const { userId, productId } = req.body;

    const cart = await Cart.findOne({ userId });
    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    cart.items = cart.items.filter((i) => i.productId.toString() !== productId);
    await cart.save();

    const populatedCart = await getPopulatedCart(userId);
    res.json({ message: "Item removed from cart", cart: populatedCart });
  } catch (error) {
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};

export const updateQuantity = async (req, res) => {
  try {
    const { userId, productId, quantity } = req.body;

    const cart = await Cart.findOne({ userId });
    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    const item = cart.items.find((i) => i.productId.toString() === productId);
    if (!item) {
      return res.status(404).json({ message: "Item not found in cart" });
    }

    item.quantity = Number(quantity);
    await cart.save();

    const populatedCart = await getPopulatedCart(userId);
    res.json({ message: "Item quantity updated", cart: populatedCart });
  } catch (error) {
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};

export const getCart = async (req, res) => {
  try {
    const { userId } = req.params;
    const cart = await getPopulatedCart(userId);

    if (!cart) {
      return res.json({ userId, items: [] });
    }

    res.json(cart);
  } catch (error) {
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};
