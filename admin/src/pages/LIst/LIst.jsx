import React, { useEffect, useState } from 'react'
import './LIst.css'
import axios from 'axios';
import { toast } from 'react-toastify';

const LIst = ({ url }) => {
  const [list, setList] = useState([]);

  const fetchLIst = async () => {
    const res = await axios.get(`${url}/api/food/list`);
    if (res.data) {
      setList(res.data.data)
    } else {
      toast.error("Error occured");
    }
  }

  useEffect(() => {
    fetchLIst();
  }, [])

  const removeFood = async (foodId) => {
    let res = await axios.delete(`${url}/api/food/remove/${foodId}`);
    await fetchLIst()
    if (res.data.success) {
      toast.success(res.data.message)
    } else {
      toast.error("Error deleting food")
    }
  }

  return (
    <div className='list add flex-col'>
      <p>All Foods List</p>
      <div className="list-table">
        <div className="list-table-format title">
          <b>Image</b>
          <b>Name</b>
          <b>Category</b>
          <b>Price</b>
          <b>Action</b>
        </div>
        {list.map((item, index) => {
          return (
            <div className="list-table-format" key={index}>
              <img src={`${url}/images/` + item.image} alt="" />
              <p>{item.name}</p>
              <p>{item.category}</p>
              <p>${item.price}</p>
              <p onClick={() => removeFood(item._id)} className='cursor cross'>X</p>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default LIst 