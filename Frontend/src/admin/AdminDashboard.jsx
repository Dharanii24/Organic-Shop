import React, { useEffect, useState } from 'react';
import Sidebar from './Sidebar';

export default function Dashboard() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [outOfStock, setOutOfStock] = useState(0);

  useEffect(() => {
    // Products
    fetch('http://localhost:8000/api/products')
      .then(res => res.json())
      .then(data => {
        const productList = data.products || [];
        setProducts(productList);
        const outOfStockCount = productList.filter(p => p.stock === 0).length;
        setOutOfStock(outOfStockCount);
      });

// Orders
fetch('http://localhost:8000/api/admin/orders')  // ✅ correct endpoint
  .then(res => res.json())
  .then(data => {
    const orderList = data.orders || [];
    setOrders(orderList);

    const total = orderList.reduce((sum, o) => {
      return sum + o.items.reduce((s, i) => s + i.price * i.qty, 0);
    }, 0);

    setTotalAmount(total);
  });


    // Users
    fetch('http://localhost:8000/api/users/list')
      .then(res => res.json())
      .then(data => {
        const nonAdmins = (data.users || []).filter(u => !u.isAdmin);
        setUsers(nonAdmins);
      });
  }, []);

  return (
    <div className="row adrow">
      <div className="col-12 col-md-2">
        <Sidebar />
      </div>

      <div className="col-12 col-md-10 dashboard">
        <div className="container mt-4">
          <h1 className="dashboard-title">Admin Dashboard</h1>

          <div className="row mb-4">
            <div className="col-12">
              <div className="dash-card card-highlight">
                <h2>Total Amount</h2>
                <p className="amount">₹{totalAmount.toFixed(2)}</p>
              </div>
            </div>
          </div>

          
          <div className="row">
            <div className="col-md-3 col-sm-6 mb-4">
              <div className="dash-card bg-green">
                <h4>Products</h4>
                <p>{products.length}</p>
              </div>
            </div>

            <div className="col-md-3 col-sm-6 mb-4">
              <div className="dash-card bg-blue">
                <h4>Orders</h4>
                <p>{orders.length}</p>
              </div>
            </div>

            <div className="col-md-3 col-sm-6 mb-4">
              <div className="dash-card bg-purple">
                <h4>Users</h4>
                <p>{users.length}</p>
              </div>
            </div>

            <div className="col-md-3 col-sm-6 mb-4">
              <div className="dash-card bg-orange">
                <h4>Out of Stock</h4>
                <p>{outOfStock}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// import React, { useEffect, useState } from "react";
// import Sidebar from "./Sidebar";
// import jsPDF from "jspdf";
// import "jspdf-autotable";

// export default function Dashboard() {
//   const [products, setProducts] = useState([]);
//   const [orders, setOrders] = useState([]);
//   const [users, setUsers] = useState([]);
//   const [totalAmount, setTotalAmount] = useState(0);
//   const [outOfStock, setOutOfStock] = useState(0);
//   const [filter, setFilter] = useState("day");

//   useEffect(() => {
//     // Products
//     fetch("http://localhost:8000/api/products")
//       .then(res => res.json())
//       .then(data => {
//         const productList = data.products || [];
//         setProducts(productList);
//         setOutOfStock(productList.filter(p => p.stock === 0).length);
//       });

//     // Orders
//     fetch("http://localhost:8000/api/admin/orders")
//       .then(res => res.json())
//       .then(data => {
//         const orderList = data.orders || [];
//         setOrders(orderList);

//         const total = orderList.reduce((sum, o) => {
//           return sum + o.items.reduce((s, i) => s + i.price * i.qty, 0);
//         }, 0);

//         setTotalAmount(total);
//       });

//     // Users
//     fetch("http://localhost:8000/api/users/list")
//       .then(res => res.json())
//       .then(data => {
//         const nonAdmins = (data.users || []).filter(u => !u.isAdmin);
//         setUsers(nonAdmins);
//       });
//   }, []);

//   // 🔹 Filter orders by Day / Week / Month
//   const getFilteredOrders = () => {
//     const now = new Date();

//     return orders.filter(order => {
//       const orderDate = new Date(order.createdAt);

//       if (filter === "day") {
//         return orderDate.toDateString() === now.toDateString();
//       }

//       if (filter === "week") {
//         const diff = (now - orderDate) / (1000 * 60 * 60 * 24);
//         return diff <= 7;
//       }

//       if (filter === "month") {
//         return (
//           orderDate.getMonth() === now.getMonth() &&
//           orderDate.getFullYear() === now.getFullYear()
//         );
//       }

//       return true;
//     });
//   };

//   // 🔹 Download PDF
//   const downloadPDF = () => {
//     const doc = new jsPDF();
//     const filteredOrders = getFilteredOrders();

//     const total = filteredOrders.reduce((sum, o) => {
//       return sum + o.items.reduce((s, i) => s + i.price * i.qty, 0);
//     }, 0);

//     doc.setFontSize(18);
//     doc.text("Admin Dashboard Report", 14, 20);

//     doc.setFontSize(12);
//     doc.text(`Report Type: ${filter.toUpperCase()}`, 14, 30);
//     doc.text(`Total Orders: ${filteredOrders.length}`, 14, 40);
//     doc.text(`Total Amount: ₹${total.toFixed(2)}`, 14, 50);
//     doc.text(`Products: ${products.length}`, 14, 60);
//     doc.text(`Users: ${users.length}`, 14, 70);
//     doc.text(`Out of Stock: ${outOfStock}`, 14, 80);

//     // Orders Table
//     doc.autoTable({
//       startY: 90,
//       head: [["Order ID", "Items", "Amount", "Date"]],
//       body: filteredOrders.map(o => [
//         o._id,
//         o.items.length,
//         "₹" + o.items.reduce((s, i) => s + i.price * i.qty, 0),
//         new Date(o.createdAt).toLocaleDateString()
//       ])
//     });

//     doc.save(`admin-report-${filter}.pdf`);
//   };

//   return (
//     <div className="row adrow">
//       <div className="col-12 col-md-2">
//         <Sidebar />
//       </div>

//       <div className="col-12 col-md-10 dashboard">
//         <div className="container mt-4">
//           <h1 className="dashboard-title">Admin Dashboard</h1>

//           {/* 🔹 PDF Controls */}
//           <div className="d-flex gap-3 mb-4">
//             <select
//               className="form-select w-auto"
//               value={filter}
//               onChange={e => setFilter(e.target.value)}
//             >
//               <option value="day">Day Wise</option>
//               <option value="week">Week Wise</option>
//               <option value="month">Month Wise</option>
//             </select>

//             <button className="btn btn-success" onClick={downloadPDF}>
//               Download PDF
//             </button>
//           </div>

//           {/* Total Amount */}
//           <div className="row mb-4">
//             <div className="col-12">
//               <div className="dash-card card-highlight">
//                 <h2>Total Amount</h2>
//                 <p className="amount">₹{totalAmount.toFixed(2)}</p>
//               </div>
//             </div>
//           </div>

//           {/* Cards */}
//           <div className="row">
//             <div className="col-md-3 col-sm-6 mb-4">
//               <div className="dash-card bg-green">
//                 <h4>Products</h4>
//                 <p>{products.length}</p>
//               </div>
//             </div>

//             <div className="col-md-3 col-sm-6 mb-4">
//               <div className="dash-card bg-blue">
//                 <h4>Orders</h4>
//                 <p>{orders.length}</p>
//               </div>
//             </div>

//             <div className="col-md-3 col-sm-6 mb-4">
//               <div className="dash-card bg-purple">
//                 <h4>Users</h4>
//                 <p>{users.length}</p>
//               </div>
//             </div>

//             <div className="col-md-3 col-sm-6 mb-4">
//               <div className="dash-card bg-orange">
//                 <h4>Out of Stock</h4>
//                 <p>{outOfStock}</p>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }
