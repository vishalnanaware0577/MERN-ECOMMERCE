import { Link, useNavigate } from "react-router";
import { useState, useEffect } from "react";
import api from "../api/axios";

export default function Navbar() {
    const navigate = useNavigate();
    const [cartCount, setCartCount] = useState(0);
    const userId = localStorage.getItem("userId");

    useEffect(() => {
        const loadCart = async () => {
            if (!userId) {
                setCartCount(0);
                return;
            }

            try {
                const res = await api.get(`/cart/${userId}`);
                const total = res.data.items.reduce(
                    (sum, item) => sum + item.quantity,
                    0
                );
                setCartCount(total);
            } catch (error) {
                setCartCount(0);
            }
        };

        loadCart();
        window.addEventListener("cartUpdated", loadCart);

        return () => {
            window.removeEventListener("cartUpdated", loadCart);
        };
    }, [userId]);

    const logout = () => {
        localStorage.clear();
        setCartCount(0);
        navigate("/login");
    };

    return (
        <nav className="flex justify-between p-4 shadow bg-black text-white">
            <Link to="/" className="font-bold text-xl">
                Vishal Store
            </Link>

            <div className="flex gap-6 items-center">
                {userId && (
                    <>
                        <Link to="/admin/products/add" className="text-lg">
                            Add Product
                        </Link>

                        <Link to="/admin/products" className="text-lg">
                            Products
                        </Link>
                    </>
                )}

                <Link to="/cart" className="relative text-xl">
                    🛒
                    {cartCount > 0 && (
                        <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs px-1 rounded">
                            {cartCount}
                        </span>
                    )}
                </Link>

                {!userId ? (
                    <>
                        <Link to="/login" className="text-lg">
                            Login
                        </Link>

                        <Link to="/signup" className="text-lg">
                            Signup
                        </Link>
                    </>
                ) : (
                    <button onClick={logout} className="text-lg">
                        Logout
                    </button>
                )}
            </div>
        </nav>
    );
}