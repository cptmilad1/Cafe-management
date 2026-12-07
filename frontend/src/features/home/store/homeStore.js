import { create } from "zustand";

const useHomeStore = create((set, get)=>({
    query : '',
    setQuery : (data)=>set({query : data}),

    category : 'All',
    setCategory : (data)=>set({category : data}),

    order : [],
    setOrder : (data)=>set({order : data}),

    orderNumber : 1,
    setOrderNumber : (data)=>set({orderNumber : data}),

    paymentMethod : 'Card',
    setPaymentMethod : (data)=>set({paymentMethod : data}),
    
    productOptions : {},
    setProductOptions : (data)=>set({productOptions : data})
}))

export default useHomeStore