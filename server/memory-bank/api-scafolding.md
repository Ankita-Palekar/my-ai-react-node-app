# This are all the api end points from the dummy json . 

# GET Api list 

`https://dummyjson.com/products
https://dummyjson.com/products/search?q=phone
https://dummyjson.com/products?limit=10&skip=10&select=title,price
https://dummyjson.com/products?sortBy=title&order=asc
https://dummyjson.com/products/categories
https://dummyjson.com/products/category-list
https://dummyjson.com/products/category/smartphones`


# POST API LIST 
`https://dummyjson.com/products/add
headers : { 'Content-Type': 'application/json' }
method: 'POST',
body: JSON.stringify({
    title: 'BMW Pencil',
    /* other product data */
  })`


# UPDATE / PUT API LIST
`https://dummyjson.com/products/1
method: 'PUT', /
headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    title: 'iPhone Galaxy +1'
  })`


# DELETE API LIST
`https://dummyjson.com/products/1 
method: 'DELETE'`
