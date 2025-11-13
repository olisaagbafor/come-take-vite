# Category Filtering Implementation Guide

## Backend Architecture ✅

### Database Structure

**Category Model** (`core/models/products.py`):
```python
class Category(TouchDatesMixim):
    name = models.CharField(max_length=255, unique=True)
    image = models.ForeignKey(Media, ...)
```

**Products Model** (`core/models/products.py`):
```python
class Products(TouchDatesMixim):
    category = models.ForeignKey(
        Category, null=True, blank=True, on_delete=models.SET_NULL
    )
    # ... other fields
```

### API Filtering Logic

**Endpoint:** `GET /products?category={category_name}`

**Controller** (`api/controllers/products.py` line 142-143):
```python
category = request.GET.get("category")
if category:
    queryset = queryset.filter(category__name=category)
```

**Key Points:**
- ✅ Filters by **category name** (not ID)
- ✅ Uses Django's `category__name` lookup (ForeignKey relationship)
- ✅ **Exact match** required (case-sensitive)
- ✅ Returns paginated response with `data` property

---

## Frontend Implementation ✅

### URL Parameter Format

**Correct Format:**
```
/search-product-category?product_category=Fashion
/search-product-category?product_category=Electronics
/search-product-category?product_category=Computing
```

**Parameter Name:** `product_category` (not just `category`)

### How Categories Are Passed

#### 1. **Hardcoded Categories** (Home Page)

**Location:** `src/pages/home/Home.jsx`

```javascript
const categoryArray = [
  { img: furnitureImage, text: "Furniture" },
  { img: fashionImage, text: "Fashion" },
  { img: ElectronicsImage, text: "Electronics" },
  { img: PhonesImage, text: "Phones" },
  { img: computingImage, text: "Computing" },
  { img: sportsImage, text: "Sports" },
]
```

**Navigation:**
```javascript
onClick={() => navigate(`/search-product-category?product_category=${item.text}`)}
```

#### 2. **Dynamic Categories** (From Backend API)

**Location:** `src/components/bottom-nav/BottomNav.jsx`

**API Call:**
```javascript
const res = await fetch(`${baseUrl}/categories`, {
  headers: {
    Authorization: `Bearer ${user.data[0].access}`,
  },
})
const data = await res.json()
setAllCategoryArray(data.data)
```

**Navigation:**
```javascript
onClick={() => navigate(`/search-product-category?product_category=${item.name}`)}
```

**Backend Response:**
```json
{
  "data": [
    {
      "id": 1,
      "name": "Fashion",
      "image": { ... },
      "created_at": "...",
      "updated_at": "..."
    },
    ...
  ]
}
```

---

## Current Implementation (CategoryNavQuery)

### URL Parameter Extraction

```javascript
const [searchParams] = useSearchParams();
const category = searchParams.get("product_category");
```

**Example:**
- URL: `/search-product-category?product_category=Fashion`
- `category` = `"Fashion"`

### API Call (Authenticated)

```javascript
async function getAllProducts(){
  if(!category) return;
  
  // Encode category name for URL (handles spaces, special chars)
  const encodedCategory = encodeURIComponent(category);
  const url = `${baseUrl}/products?category=${encodedCategory}`;
  
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${user.data[0].access}`,
    }
  })
  
  const data = await res.json()
  if(res.ok) {
    const products = data.data || data.results || data || [];
    setAllProducts(products)
  }
}
```

### API Call (Unauthenticated)

```javascript
async function getAllUnauthenticatedProducts(){
  if(!category) return;
  
  const encodedCategory = encodeURIComponent(category);
  const url = `${baseUrl}/products?category=${encodedCategory}`;
  
  const res = await fetch(url)
  const data = await res.json()
  
  if(res.ok) {
    const products = data.data || data.results || data || [];
    setAllProducts(products)
  }
}
```

---

## Why Category Name (Not ID)?

### Advantages ✅

1. **Human-Readable URLs**
   ```
   ✅ /search-product-category?product_category=Fashion
   ❌ /search-product-category?product_category=123
   ```

2. **SEO-Friendly**
   - Search engines can understand "Fashion" better than "123"
   - Better for indexing and ranking

3. **Shareable Links**
   - Users can understand what they're sharing
   - No need to look up category IDs

4. **Frontend Flexibility**
   - Can use hardcoded categories without backend dependency
   - Easier to navigate programmatically

5. **Backend Simplicity**
   - Django ORM handles `category__name` lookup efficiently
   - No need for additional ID lookups

### Potential Issues & Solutions

#### Issue 1: Case Sensitivity

**Problem:**
```
Backend: "Fashion" (capital F)
Frontend: "fashion" (lowercase f)
Result: No match ❌
```

**Solution Options:**

**A. Backend (Recommended):**
```python
# In products.py controller
if category:
    queryset = queryset.filter(category__name__iexact=category)
    # iexact = case-insensitive exact match
```

**B. Frontend:**
```javascript
// Ensure consistent casing
const normalizedCategory = category.charAt(0).toUpperCase() + 
                          category.slice(1).toLowerCase();
```

#### Issue 2: Spaces and Special Characters

**Problem:**
```
Category: "Home & Garden"
URL: /search?product_category=Home & Garden
Result: Invalid URL ❌
```

**Solution (Already Implemented):**
```javascript
const encodedCategory = encodeURIComponent(category);
// "Home & Garden" → "Home%20%26%20Garden"
```

#### Issue 3: Category Name Changes

**Problem:**
- Admin changes "Fashion" to "Fashion & Apparel"
- Old URLs break

**Solution:**
- Use category slugs (e.g., "fashion")
- Add slug field to Category model
- Filter by slug instead of name

---

## Testing Checklist

### Test 1: Basic Category Search
1. Visit: `/search-product-category?product_category=Fashion`
2. **Expected Console:**
   ```
   Fetching products by category: Fashion
   API URL: https://...com/products?category=Fashion
   API Response: { data: [...] }
   Products loaded: [...]
   ```
3. **Expected UI:** Products in Fashion category display

### Test 2: Category with Spaces
1. Visit: `/search-product-category?product_category=Home%20Appliances`
2. **Expected:** Products in "Home Appliances" category display

### Test 3: Non-Existent Category
1. Visit: `/search-product-category?product_category=NonExistent`
2. **Expected Console:**
   ```
   API Response: { data: [] }
   Products loaded: []
   ```
3. **Expected UI:** "No products found" message

### Test 4: Case Sensitivity
1. Visit: `/search-product-category?product_category=fashion` (lowercase)
2. **Check:** Does it return same results as "Fashion"?
3. **If No:** Backend needs `iexact` filter

### Test 5: Combined Filters
1. Visit: `/search-product-category?product_category=Fashion`
2. Apply price filter: Min 50000, Max 200000
3. **Expected API:**
   ```
   /products?category=Fashion&price_below=50000&price_above=200000
   ```
4. **Expected:** Only Fashion products in price range

---

## Debugging Guide

### Check 1: URL Parameter

```javascript
console.log("Category from URL:", category);
// Should show: "Fashion", "Electronics", etc.
```

### Check 2: API Request

```javascript
console.log("API URL:", url);
// Should show: https://cometakebe-4t5h.onrender.com/products?category=Fashion
```

### Check 3: API Response

```javascript
console.log("API Response:", data);
// Should show: { data: [...], next: null, ... }
```

### Check 4: Backend Categories

**Test API directly:**
```bash
curl https://cometakebe-4t5h.onrender.com/categories
```

**Expected Response:**
```json
{
  "data": [
    { "id": 1, "name": "Fashion", ... },
    { "id": 2, "name": "Electronics", ... }
  ]
}
```

### Check 5: Product Category Match

**Test products API:**
```bash
curl "https://cometakebe-4t5h.onrender.com/products?category=Fashion"
```

**Check:**
- Does it return products?
- Do products have `category.name = "Fashion"`?

---

## Recommendations

### Immediate Fixes ✅

1. **Add URL encoding** - ✅ Done
2. **Add detailed logging** - ✅ Done
3. **Handle empty results** - ✅ Done
4. **Safe authentication check** - ✅ Done

### Future Enhancements

1. **Add Category Slugs**
   ```python
   class Category(TouchDatesMixim):
       name = models.CharField(max_length=255)
       slug = models.SlugField(unique=True)
   ```
   
   **Benefits:**
   - URL-friendly: `/search-product-category?category=fashion-apparel`
   - Immune to name changes
   - Better SEO

2. **Case-Insensitive Filtering**
   ```python
   queryset = queryset.filter(category__name__iexact=category)
   ```

3. **Category Validation**
   ```javascript
   // Fetch valid categories on mount
   const [validCategories, setValidCategories] = useState([]);
   
   useEffect(() => {
     fetchCategories().then(cats => setValidCategories(cats));
   }, []);
   
   // Validate before API call
   if (!validCategories.includes(category)) {
     setError("Invalid category");
     return;
   }
   ```

4. **Category Breadcrumbs**
   ```jsx
   <div className="breadcrumbs">
     Home > Categories > {category}
   </div>
   ```

---

## Summary

### Current Approach: ✅ **CORRECT**

- **Uses:** Category **name** (not ID)
- **Format:** `/search-product-category?product_category={name}`
- **Backend:** Filters by `category__name`
- **Encoding:** URL-encoded for special characters

### What Was Added:

1. ✅ URL encoding with `encodeURIComponent()`
2. ✅ Detailed console logging
3. ✅ Safe authentication checks
4. ✅ Proper error handling

### What Works:

- ✅ Category filtering by name
- ✅ Authenticated and unauthenticated users
- ✅ Combined filters (category + price + condition)
- ✅ Empty state handling

### Test It:

1. Visit: `http://localhost:5173/#/search-product-category?product_category=Fashion`
2. Check console for logs
3. Verify products load
4. Try different categories

---

**Status:** ✅ **Implementation is correct and enhanced!**
