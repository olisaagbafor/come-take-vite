# Test Category API

## Quick Test

Open your browser console and run this:

```javascript
// Test 1: Check what categories exist in backend
fetch('https://cometakebe-4t5h.onrender.com/categories')
  .then(res => res.json())
  .then(data => {
    console.log('=== BACKEND CATEGORIES ===');
    console.log('Full response:', data);
    if (data.data) {
      console.log('Category names:', data.data.map(cat => cat.name));
    }
  });

// Test 2: Try fetching products by "Computing"
fetch('https://cometakebe-4t5h.onrender.com/products?category=Computing')
  .then(res => res.json())
  .then(data => {
    console.log('=== PRODUCTS FOR "Computing" ===');
    console.log('Response:', data);
    console.log('Product count:', data.data ? data.data.length : 0);
  });

// Test 3: Try case variations
fetch('https://cometakebe-4t5h.onrender.com/products?category=computing')
  .then(res => res.json())
  .then(data => {
    console.log('=== PRODUCTS FOR "computing" (lowercase) ===');
    console.log('Product count:', data.data ? data.data.length : 0);
  });
```

## What to Check

1. **Do the backend category names match?**
   - Frontend uses: "Computing", "Fashion", "Electronics"
   - Backend might have: "computing", "fashion", "electronics" (lowercase)
   - Or different names entirely

2. **Are there products in that category?**
   - Backend might have the category but no products assigned to it

3. **Is it case-sensitive?**
   - "Computing" vs "computing"
