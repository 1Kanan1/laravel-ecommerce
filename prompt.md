I wanna build a simple e-commerce website (like shopify)
using Laravel and React, which is then deployed in Docker with
some dnsmasq (probably), all for learning purposes. This doesn't 
mean you won't write code. You will. But, I have to understand 
the decisions behind it and the code syntax you write.
This is my first time using Laravel (and PHP in general), so
I must understand it well. But first, you have to roast my design.

Our data modeling should be this:
- We have products with the following parameters: 
  `name`, `category`, `amount`, `created_at`, `updated_at`
- A customer has the following parameters:
  `name` (no `surname`), `email`, `password`, `created_at`,
  `role` (either `USER` or `ADMIN`; alternatively, we can use `is_admin`)
- We have a shopping cart which contains a list of selected products
  (such as, its name and the amount)
- We have a front welcome page, products navigation bar 
  with different categories
