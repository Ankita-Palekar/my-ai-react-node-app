# You are a system designer and developer having a deep knowledge and expertise about the coding. 
# Here are the steps I want you to do. 
# previously coding has been done throught the copilot so take care of the code accordingly 


# update 1
1. Current system is using dummy-products.json as the database. 
2. I want you to use the .env credentials located in my-ai-app/.env file and pick the data from the productslist table and use that for the express data . Do the necessary database conenction and instead of pulling data from the file now pull from the db 
3. Pointers to check 
    1. check system design for express my-ai-app/server is in place
    2. check if system design in my-ai-app/client-app is in place
4. Fix if any modifications are required.

# update 2
1. Take care of this login in the react js 
2. I want you to allow user to add more than one product in the cart. 
3. If product is already added to the cart then only enable (-) button to remove the product from the cart or else disable the button 
4. In cart page input box should be given to add the quanitty for the product. 
5. Rund off the prices in places to have only 2 places after the decimal 
6. Introduce local storage in the redux toolkit store so that even when user reloads the page cart items are intact 


# update 3
1. We have users table in the database and user_orders in the database. You can check schema  from the my-ai-app/memory-bank/schema.md file 
2. I want you to give and option to create the user and then signin
3. once user adds products to the cart and buys product it should reflect in the user_orders tables with the quantity he purchased. and that is our orderd items.
4. There should be a tab to see ordered items. also if he wants to buy that item again it should show buy again button

# update 4
1. Introduce my orders tab in the home page as well
2. Introduce routes in the react js for products, cart , my orders 
3. Signed in User is not shown and there is no logout functionality So want you to do the that give logout option for the signed in user. 
4. Localstorage for the cart items is not in place as soon as relaod the page cart is empty. Make sure redux updatewith local storage is done 



# update 5
1. Can you use graphql for the CRUD operations. in front end and back end. 
