import { useEffect, useState } from "react";
import { ENV } from "../config/env";
import { Link } from "react-router";

type Category = {
  _id: string;
  category_name: string;
  slug: string;
};

export default function CategoriesPage() {
   const [categories, setCategories] = useState<Category[]>([]);

   useEffect(()=>{
    const fetchCategories = async () => {
      try {
        const response = await fetch(`${ENV.API_URL}/categories/p/categories-tree`);
        const data = await response.json();
        setCategories(data.data);
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    };
    //gọi hàm để lấy dữ liệu danh mục từ API
    fetchCategories();

   }, []);

   console.log('<<=== 🚀 categories ===>>',categories);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Danh mục</h1>
      <ul className="space-y-2">
        {categories.map((category) => (
          <li key={category._id} className="p-4 border rounded shadow">
            <h2 className="text-lg font-semibold">
              <Link to={`/categories/${category._id}`} className="text-blue-500 hover:underline">
                {category.category_name}
              </Link>
            </h2>
          </li>
        ))}
      </ul>
    </div>
  );
} 