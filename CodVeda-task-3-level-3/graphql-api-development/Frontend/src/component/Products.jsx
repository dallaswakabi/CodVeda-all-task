import React, { useState } from "react";

import { useQuery, useMutation } from "@apollo/client/react";

import {
  GET_PRODUCTS,
  CREATE_PRODUCT,
  UPDATE_PRODUCT,
  DELETE_PRODUCT
} from "../graphql/operations";

function Products() {

  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);

  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    stock: ""
  });

  const { data, loading, error, refetch } = useQuery(
    GET_PRODUCTS,
    {
      variables: {
        search: search || null,
        page: 1,
        limit: 20
      }
    }
  );

  const [createProduct] = useMutation(CREATE_PRODUCT);
  const [updateProduct] = useMutation(UPDATE_PRODUCT);
  const [deleteProduct] = useMutation(DELETE_PRODUCT);

  const submit = async (e) => {
    e.preventDefault();

    const input = {
      ...form,
      price: Number(form.price),
      stock: Number(form.stock)
    };

    try {
      if (editing) {
        await updateProduct({
          variables: {
            id: editing,
            input
          }
        });
      } else {
        await createProduct({
          variables: { input }
        });
      }

      setEditing(null);

      setForm({
        name: "",
        description: "",
        price: "",
        stock: ""
      });

      await refetch();

    } catch (err) {
      alert(err.message);
    }
  };

  const handleEdit = (product) => {

    setEditing(product.id);

    setForm({
      name: product.name,
      description: product.description,
      price: product.price,
      stock: product.stock
    });
  };

  const handleDelete = async (id) => {

    if (!window.confirm("Delete this product?")) return;

    try {
      await deleteProduct({
        variables: { id }
      });

      await refetch();

    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <p>Loading products...</p>;

  return (
    <div>

      <h2>Product Management</h2>

      <input
        placeholder="Search products..."
        value={search}
        onChange={e => setSearch(e.target.value)}
      />

      <form className="product-form" onSubmit={submit}>

        <h3>{editing ? "Update Product" : "Add Product"}</h3>

        <input
          placeholder="Product name"
          required
          value={form.name}
          onChange={e =>
            setForm({...form, name:e.target.value})
          }
        />

        <input
          placeholder="Description"
          value={form.description}
          onChange={e =>
            setForm({...form, description:e.target.value})
          }
        />

        <input
          type="number"
          placeholder="Price"
          min="0"
          step="0.01"
          required
          value={form.price}
          onChange={e =>
            setForm({...form, price:e.target.value})
          }
        />

        <input
          type="number"
          placeholder="Stock"
          min="0"
          required
          value={form.stock}
          onChange={e =>
            setForm({...form, stock:e.target.value})
          }
        />

        <button type="submit">
          {editing ? "Update" : "Create"}
        </button>

        {editing && (
          <button type="button" onClick={() => {
            setEditing(null);
            setForm({name:"",description:"",price:"",stock:""});
          }}>
            Cancel
          </button>
        )}

      </form>

      {error && <p className="error">{error.message}</p>}

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Created By</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {data?.products.items.map(product => (

              <tr key={product.id}>

                <td>{product.name}</td>

                <td>{product.price}</td>

                <td>{product.stock}</td>

                <td>{product.createdBy?.name}</td>

                <td>
                  <button onClick={() => handleEdit(product)}>
                    Edit
                  </button>

                  <button
                    className="delete"
                    onClick={() => handleDelete(product.id)}
                  >
                    Delete
                  </button>
                </td>

              </tr>

            ))}
          </tbody>
        </table>
      </div>

    </div>
  );
}

export default Products;