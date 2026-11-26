import { useEffect, useState } from "react";
import { ENV } from "../config/env";

type Product = {
  _id: string;
  product_name: string;
    slug: string;
    price: number;
}

const ProductListPage = () => {

     const [products, setProducts] = useState<Product[]>([]);
    
       useEffect(()=>{
        const fetchProducts = async () => {
          try {
            const response = await fetch(`${ENV.API_URL}/products`);
            const data = await response.json();
            setProducts(data.data);
          } catch (error) {
            console.error("Error fetching products:", error);
          }
        };
        //gọi hàm để lấy dữ liệu sản phẩm từ API
        fetchProducts();
    
       }, []);

    console.log('<<=== 🚀 products ===>>',products);

  return (
    <div>ProductListPage</div>
  )
}

export default ProductListPage