# Debugging Guide - Product Search Issues

## Current Status

I've added comprehensive debugging logs to help identify why products aren't loading on:
1. `/search?product_name=sneakers`
2. `/search-product-category?product_category=Fashion`

## Changes Made

### 1. Enhanced Logging
Added detailed console logs at every step:

```javascript
// In useEffect
console.log("=== CategoryQuery useEffect triggered ===");
console.log("Product name:", name);
console.log("User:", user ? "Authenticated" : "Not authenticated");

// In API calls
console.log("API Response:", data);
console.log("Products loaded:", products);
```

### 2. Fixed Response Handling
Changed from rigid `data.data` to flexible fallback:

```javascript
// Before (rigid)
setAllProducts(data.data || [])

// After (flexible)
const products = data.data || data.results || data || [];
setAllProducts(products)
```

This handles different response structures:
- Paginated: `{ data: [...], next: "...", previous: "..." }`
- Direct array: `[...]`
- Results format: `{ results: [...] }`

## How to Debug

### Step 1: Open Browser Console
1. Press `F12` to open DevTools
2. Go to the **Console** tab
3. Clear the console (trash icon)

### Step 2: Navigate to Search Page
Visit: `http://localhost:5173/#/search?product_name=sneakers`

### Step 3: Check Console Output

You should see logs in this order:

```
=== CategoryQuery useEffect triggered ===
Product name: sneakers
User: Authenticated (or "Not authenticated")
Calling getAllProducts (authenticated)
API Response: { ... }
Products loaded: [...]
```

### Step 4: Analyze the Output

#### ✅ **If you see "API Response"**
The API call is working. Check what the response looks like:

**Good Response:**
```javascript
API Response: {
  data: [
    { id: 1, name: "Nike Sneakers", ... },
    { id: 2, name: "Adidas Sneakers", ... }
  ],
  next: null,
  previous: null,
  current_page: 1,
  total_pages: 1
}
Products loaded: [{ id: 1, name: "Nike Sneakers", ... }, ...]
```

**Empty Response:**
```javascript
API Response: { data: [] }
Products loaded: []
```
This means the backend has no products matching "sneakers"

**Error Response:**
```javascript
API Response: { error: "...", message: "..." }
Error loading products: { error: "..." }
```
This means the API returned an error

#### ❌ **If you DON'T see "API Response"**
The API call is failing. Check for:

**Network Error:**
```javascript
Network error: TypeError: Failed to fetch
```
- Backend is not running
- CORS issue
- Wrong baseUrl

**Authentication Error:**
```javascript
Error loading products: { detail: "Authentication credentials were not provided" }
```
- User token is invalid or expired
- Need to log in again

### Step 5: Check Network Tab
1. Open DevTools **Network** tab
2. Filter by "Fetch/XHR"
3. Look for the request to `/products?product_name=sneakers`

**Check:**
- ✅ Status: Should be `200 OK`
- ❌ Status: `401` = Authentication issue
- ❌ Status: `404` = Wrong URL
- ❌ Status: `500` = Backend error

Click on the request to see:
- **Headers**: Check Authorization header
- **Response**: See actual API response
- **Preview**: Formatted JSON view

## Common Issues & Solutions

### Issue 1: "No product name in URL"
**Symptom:** Console shows "No product name in URL"

**Cause:** URL parameter is missing or misspelled

**Check:**
- URL should be: `#/search?product_name=sneakers`
- NOT: `#/search?name=sneakers` (wrong param name)
- NOT: `#/search/sneakers` (wrong format)

**Solution:** Ensure the search form uses correct parameter name:
```javascript
navigate(`/search?product_name=${searchTerm}`)
```

### Issue 2: "User: Not authenticated" but you're logged in
**Symptom:** Shows "Not authenticated" even after login

**Cause:** localStorage doesn't have user data

**Check:**
1. Open DevTools → **Application** tab
2. Go to **Local Storage** → `http://localhost:5173`
3. Look for key `user`

**Solution:** 
- If missing: Log in again
- If present but wrong format: Clear localStorage and log in again

### Issue 3: Products load but show "No products found"
**Symptom:** Console shows products loaded but UI shows empty state

**Cause:** Mismatch between data structure and component expectations

**Check Console:**
```javascript
Products loaded: [{ id: 1, name: "..." }, ...]  // Array of objects
```

**Check Component:**
The `CategoryProductPageCard` component expects an array and filters by `searchText`.

**Solution:** Verify the component is receiving the correct data structure.

### Issue 4: CORS Error
**Symptom:** 
```
Access to fetch at 'https://cometakebe-4t5h.onrender.com/products' 
from origin 'http://localhost:5173' has been blocked by CORS policy
```

**Cause:** Backend doesn't allow requests from localhost

**Solution:** Backend needs to add CORS headers or you need to use a proxy.

### Issue 5: 401 Unauthorized
**Symptom:** API returns 401 status

**Cause:** Invalid or expired authentication token

**Solution:**
1. Log out
2. Clear localStorage
3. Log in again
4. Try searching again

## Testing Checklist

Run through these tests and note the console output:

### Test 1: Unauthenticated Search
1. Clear localStorage (DevTools → Application → Local Storage → Clear All)
2. Visit: `http://localhost:5173/#/search?product_name=sneakers`
3. **Expected:** "Calling getAllUnauthenticatedProducts"
4. **Expected:** API call without Authorization header

### Test 2: Authenticated Search
1. Log in to the app
2. Visit: `http://localhost:5173/#/search?product_name=sneakers`
3. **Expected:** "Calling getAllProducts (authenticated)"
4. **Expected:** API call with Authorization header

### Test 3: Category Search
1. Visit: `http://localhost:5173/#/search-product-category?product_category=Fashion`
2. **Expected:** "Category: Fashion"
3. **Expected:** API call to `/products?category=Fashion`

### Test 4: Empty Results
1. Visit: `http://localhost:5173/#/search?product_name=xyznonexistent`
2. **Expected:** "Products loaded: []"
3. **Expected:** UI shows "No products found for 'xyznonexistent'"

## API Response Formats

The backend might return different formats. Here are the possibilities:

### Format 1: Paginated Response (Most Likely)
```json
{
  "data": [
    { "id": 1, "name": "Product 1", ... }
  ],
  "next": "http://api.com/products?page=2",
  "previous": null,
  "current_page": 1,
  "total_pages": 5
}
```

### Format 2: Direct Array
```json
[
  { "id": 1, "name": "Product 1", ... }
]
```

### Format 3: Results Format
```json
{
  "results": [
    { "id": 1, "name": "Product 1", ... }
  ],
  "count": 10
}
```

The code now handles all three formats with:
```javascript
const products = data.data || data.results || data || [];
```

## Next Steps

1. **Run the app** and visit the search pages
2. **Open console** and copy all the log output
3. **Share the logs** so we can identify the exact issue
4. **Check Network tab** to see the actual API responses

## Files Modified

- `src/pages/categoryQuery/CategoryQuery.jsx` - Added debugging logs
- `src/pages/categoryNavQuery/CategoryNavQuery.jsx` - Added debugging logs

## Quick Test Script

Paste this in the browser console to test API directly:

```javascript
// Test product search
fetch('https://cometakebe-4t5h.onrender.com/products?product_name=sneakers')
  .then(res => res.json())
  .then(data => console.log('Direct API test:', data))
  .catch(err => console.error('Direct API error:', err));

// Test category search
fetch('https://cometakebe-4t5h.onrender.com/products?category=Fashion')
  .then(res => res.json())
  .then(data => console.log('Category API test:', data))
  .catch(err => console.error('Category API error:', err));
```

This will show if the API is working independently of the React code.
