import { MdKeyboardArrowRight } from "react-icons/md";
import { GoArrowRight } from "react-icons/go";
import CategoryProductPageCard from "../../components/categories-product-page/CategoryProductPage";
import { BsFilterLeft } from "react-icons/bs";
import { FaCheck } from "react-icons/fa6";
import { useEffect, useState } from "react";
import { MdOutlineClose } from "react-icons/md";
import CategoriesProductPageDown from "../../components/categories-product-page-down/CategoriesProductPageDown";
import { IoIosSearch } from "react-icons/io";
import { useNavigate, useSearchParams } from "react-router-dom";
import SkeletonLoader from "../../components/skeleton-loader/SkeletonLoader";
import { useDebounce } from "../../hooks/useDebounce";

const CategoryQuery = ({baseUrl}) => {

  const [searchParams] = useSearchParams();
  const name = searchParams.get("product_name");
  
  // Safely parse user from localStorage
  let user = null;
  try {
    const userStr = localStorage.getItem('user');
    if (userStr && userStr !== 'null' && userStr !== 'undefined') {
      user = JSON.parse(userStr);
    }
  } catch (e) {
    console.error("Error parsing user from localStorage:", e);
    user = null;
  }

  useEffect(() => {
    console.log("=== CategoryQuery useEffect triggered ===");
    console.log("Product name:", name);
    console.log("User object:", user);
    console.log("Is authenticated:", user && user.data && user.data[0] ? "Yes" : "No");
    
    window.scrollTo(0, 0)
    if(name) {
      // Check if user exists AND has valid data structure
      if(user && user.data && user.data[0] && user.data[0].access){
        console.log("Calling getAllProducts (authenticated)");
        getAllProducts()
      }else{
        console.log("Calling getAllUnauthenticatedProducts");
        getAllUnauthenticatedProducts()
      }
    } else {
      console.log("No product name in URL");
    }
},[name])


    const productTypeArray = [
      {
        label:'Brand New',
        value:'brand_new'
      },
      {
        label:'Fairly Used',
        value:'fairly_used'
      }
    ]

    const priceRangeArray= [
      {
        label:'Below ₦50,000',
        maxVal:50000,
        minVal:0,
      },
      {
        label:'₦50,000 - ₦100,000',
        priceRange: {
          min: 50000,
          max: 100000,
        }
      },
      {
        label:'₦110,000 - ₦160,000',
        priceRange: {
          min: 110000,
          max: 160000,
        }
      },
      {
        label:'₦170,000 - ₦220,000',
        priceRange: {
          min: 170000,
          max: 220000,
        }
      },
      {
        label:'₦230,000 - ₦280,000',
        priceRange: {
          min: 230000,
          max: 280000,
        }
      },
      {
        label:'₦290,000 and Above',
        priceRange:{
          min: 290000,
          max: 9000000,
        }
      }
    ]

    const [showFilter, setShowFilter] = useState(false)
    const navigate = useNavigate()

    const [allProducts, setAllProducts] = useState([])
    const [loader, setLoader] = useState(false)

    async function getAllProducts(){
      if(!name) return;
      setLoader(true)
      try {
        const res = await fetch(`${baseUrl}/products?product_name=${name}`,{
          headers: (user && user.data && user.data[0] && user.data[0].access) ? {
              Authorization:`Bearer ${user.data[0].access}`,
          } : {}
        })
        const data = await res.json()
        console.log("API Response:", data);
        if(res.ok) {
          // Backend returns paginated response with 'data' property
          const products = data.data || data.results || data || [];
          setAllProducts(products)
          console.log("Products loaded:", products);
        } else {
          console.error("Error loading products:", data);
          setAllProducts([]);
        }
      } catch(error) {
        console.error("Network error:", error);
        setAllProducts([]);
      } finally {
        setLoader(false)
      }
  }
  
  async function getAllUnauthenticatedProducts(){
    if(!name) return;
    setLoader(true)
    try {
      const res = await fetch(`${baseUrl}/products?product_name=${name}`)
      const data = await res.json()
      console.log("API Response:", data);
      if(res.ok) {
        // Backend returns paginated response with 'data' property
        const products = data.data || data.results || data || [];
        setAllProducts(products)
        console.log("Products loaded:", products);
      } else {
        console.error("Error loading products:", data);
        setAllProducts([]);
      }
    } catch(error) {
      console.error("Network error:", error);
      setAllProducts([]);
    } finally {
      setLoader(false)
    }
  }

  const [condition, setCondition] = useState('')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [searchText, setSearchText] = useState('')
  const [priceError, setPriceError] = useState('')
  const debouncedSearchText = useDebounce(searchText, 500)

  // Validate price range
  const validatePriceRange = () => {
    if (minPrice && maxPrice) {
      const min = parseFloat(minPrice);
      const max = parseFloat(maxPrice);
      if (min > max) {
        setPriceError('Minimum price cannot be greater than maximum price');
        return false;
      }
    }
    setPriceError('');
    return true;
  }

  // Clear all filters
  const clearFilters = () => {
    setCondition('');
    setMinPrice('');
    setMaxPrice('');
    setPriceError('');
    // Reload products without filters
    if(name) {
      if(user && user.data && user.data[0] && user.data[0].access){
        getAllProducts()
      }else{
        getAllUnauthenticatedProducts()
      }
    }
  }

  async function filterProducts(){
    // Validate price range before filtering
    if (!validatePriceRange()) {
      return;
    }
    
    setLoader(true)
    
    // Build query parameters dynamically
    const queryParams = new URLSearchParams();
    
    if (name) queryParams.append('product_name', name);
    // Backend: price__gte=price_below, price__lte=price_above
    // So: minPrice -> price_below (minimum), maxPrice -> price_above (maximum)
    if (minPrice) queryParams.append('price_below', minPrice);
    if (maxPrice) queryParams.append('price_above', maxPrice);
    if (condition) queryParams.append('condition', condition);
    
    const queryString = queryParams.toString();
    const url = `${baseUrl}/products${queryString ? `?${queryString}` : ''}`;
    
    try {
      const res = await fetch(url, {
        headers: (user && user.data && user.data[0] && user.data[0].access) ? {
          Authorization: `Bearer ${user.data[0].access}`
        } : {}
      });
      const data = await res.json();
      console.log("Filter API Response:", data);
      
      if (res.ok) {
        setShowFilter(false);
        const products = data.data || data.results || data || [];
        setAllProducts(products);
        console.log("Filtered products:", products);
      } else {
        console.error("Error fetching products:", data);
        setAllProducts([]);
      }
    } catch (error) {
      console.error("Network or fetch error:", error);
    } finally {
      setLoader(false);
    }
  }


  return (
    <div>
        <div className="lg:flex items-center justify-start px-12 py-5 gap-4 hidden">
            <p className="cursor-pointer" onClick={() => navigate('/')}>Home</p>
            <MdKeyboardArrowRight />
            <p>Computing</p>
        </div>

        <div className="px-6 pb-8 pt-4">
            <div className="flex gap-[rem]">
              {/* DESKTOP FILTER*/}
                <div className="w-[20%] sticky z-[10] h-full bg-white left-0 category-left border border-[#EDEDED] py-8 px-4">
                    <p className="font-[700] text-[18px] text-primary-color mt-[16px]">Categories</p>
                    <div className="mt-[]">
                        <div className="product-type text-gray-400">
                        {productTypeArray.map(type => (
                          <div>
                            <div class="inline-flex items-center my-[5px]">
                            <label class="relative flex items-center px-2 rounded-full cursor-pointer" htmlFor="check">
                              <input type="checkbox" onChange={() => setCondition(type.value)} 
                                class="before:content[''] peer relative h-5 w-5 cursor-pointer appearance-none rounded-md border border-blue-gray-200 transition-all before:absolute before:top-2/4 before:left-2/4 before:block before:h-12 before:w-12 before:-translate-y-2/4 before:-translate-x-2/4 before:rounded-full before:bg-blue-gray-500 before:opacity-0 before:transition-opacity checked:bg-transparent checked:border-secondary-color"
                                id="check" />
                              <span
                                class="absolute text-white transition-opacity opacity-0 pointer-events-none top-2/4 left-2/4 -translate-y-2/4 -translate-x-2/4 peer-checked:opacity-100">
                                <FaCheck fontSize={"12px"} style={{color:"#96BF47"}}/>
                              </span>
                            </label>
                            <label class="mt-px font-light text-gray-700 cursor-pointer select-none" htmlFor="check">
                              {type.label}
                            </label>
                            </div>
                          </div>
                          ))}
                        </div>
                    </div>

                    <div className="mt-[30px]">
                        <p className="font-[700] text-[18px] text-primary-color mt-[16px] mb-[10px]">Custom Price Range</p>
                        <div className="product-type text-gray-400 flex items-center gap-3">
                            <div className="flex items-center gap-3 px-2 rounded-[4px] cursor-pointer w-full justify-between" style={{ border: "1px solid gray" }}>
                                <input 
                                  type="number" 
                                  className="w-full outline-none py-1" 
                                  placeholder="Min (₦)" 
                                  value={minPrice} 
                                  onChange={e => setMinPrice(e.target.value)}
                                  min="0"
                                />
                            </div>
                            <div className="flex items-center gap-3 px-2 rounded-[4px] cursor-pointer w-full justify-between" style={{ border: "1px solid gray" }}>
                                <input 
                                  type="number" 
                                  className="w-full outline-none py-1" 
                                  placeholder="Max (₦)" 
                                  value={maxPrice} 
                                  onChange={e => setMaxPrice(e.target.value)}
                                  min="0"
                                />
                            </div>
                        </div>
                        {priceError && (
                          <p className="text-red-500 text-[12px] mt-2">{priceError}</p>
                        )}
                        <div className="flex gap-2 mt-5">
                          <button 
                            onClick={filterProducts} 
                            className="px-2 py-2 rounded-[4px] flex-1 bg-secondary-color text-white hover:opacity-90"
                          >
                            Apply Filter
                          </button>
                          <button 
                            onClick={clearFilters} 
                            className="px-2 py-2 rounded-[4px] border border-gray-400 text-gray-600 hover:bg-gray-100"
                          >
                            Clear
                          </button>
                        </div>
                    </div>
                </div>
                {/* END DESKTOP FILTER*/}


                {/* MOBILE FILTER*/}
                {
                  showFilter &&
                  <>
                    <div className="h-full w-full fixed top-0 left-0 z-[99]" style={{ background:"rgba(14, 14, 14, 0.58)" }} onClick={() => setShowFilter(false)}></div>
                    <div className="fixed top-[50%] left-[50%] z-[99] flex items-center justify-center w-full" style={{ transform: "translate(-50%, -50%)" }}>
                      <div className="w-[90%] px-8 overflow-y-scroll pt-4 pb-8 h-[90%] bg-white">
                        <div className="flex items-center justify-start gap-8">
                          <MdOutlineClose cursor={"pointer"} onClick={() => setShowFilter(false)}/>
                          <div className="px-[64px] rounded-full py-2 bg-[#D9D9D9]"></div>
                        </div>
                          <p className="font-[700] text-[18px] text-primary-color mt-[16px] border-b pb-1">Filter</p>
                          <div className="mt-[30px]">
                              <p className="font-[700] text-[18px] text-primary-color mt-[16px] mb-[10px]">Type</p>
                              <div className="product-type text-gray-400">
                              {productTypeArray.map(type => (
                                <div>
                                  <div class="inline-flex items-center my-[5px]">
                                  <label class="relative flex items-center px-2 rounded-full cursor-pointer" htmlFor="check">
                                    <input type="checkbox" onChange={() => setCondition(type.value)}
                                      class="before:content[''] peer relative h-5 w-5 cursor-pointer appearance-none rounded-md border border-blue-gray-200 transition-all before:absolute before:top-2/4 before:left-2/4 before:block before:h-12 before:w-12 before:-translate-y-2/4 before:-translate-x-2/4 before:rounded-full before:bg-blue-gray-500 before:opacity-0 before:transition-opacity checked:bg-transparent checked:border-secondary-color"
                                      id="check" />
                                    <span
                                      class="absolute text-white transition-opacity opacity-0 pointer-events-none top-2/4 left-2/4 -translate-y-2/4 -translate-x-2/4 peer-checked:opacity-100">
                                      <FaCheck fontSize={"12px"} style={{color:"#96BF47"}}/>
                                    </span>
                                  </label>
                                  <label class="mt-px font-light text-gray-700 cursor-pointer select-none" htmlFor="check">
                                    {type.label}
                                  </label>
                                  </div>
                                </div>
                                ))}
                              </div>
                          </div>

                        <div className="mt-[30px]">
                          <p className="font-[700] text-[18px] text-primary-color mt-[16px] mb-[10px]">Custom Price Range</p>
                          <div className="product-type text-gray-400 flex items-center gap-3">
                              <div className="flex items-center gap-3 px-2 rounded-[4px] cursor-pointer w-full justify-between" style={{ border: "1px solid gray" }}>
                                  <input 
                                    type="number" 
                                    className="w-full outline-none py-1" 
                                    onChange={e => setMinPrice(e.target.value)} 
                                    placeholder="Min (₦)"
                                    value={minPrice}
                                    min="0"
                                  />
                              </div>
                              <div className="flex items-center gap-3 px-2 rounded-[4px] cursor-pointer w-full justify-between" style={{ border: "1px solid gray" }}>
                                  <input 
                                    type="number" 
                                    className="w-full outline-none py-1" 
                                    onChange={e => setMaxPrice(e.target.value)} 
                                    placeholder="Max (₦)"
                                    value={maxPrice}
                                    min="0"
                                  />
                              </div>
                          </div>
                          {priceError && (
                            <p className="text-red-500 text-[12px] mt-2">{priceError}</p>
                          )}
                          <div className="flex gap-2 mt-5">
                            <button 
                              onClick={filterProducts} 
                              className="px-2 py-2 rounded-[4px] flex-1 bg-secondary-color text-white"
                            >
                              Apply Filter
                            </button>
                            <button 
                              onClick={clearFilters} 
                              className="px-2 py-2 rounded-[4px] border border-gray-400 text-gray-600"
                            >
                              Clear
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </>
                }
                {/* END MOBILE FILTER*/}


                <div className="w-[75%] lg:ml-[2rem] ml-0 category-right">
                    <div className="flex bg-primary-color text-white items-center justify-between rounded-[4px] px-3 py-4 mb-8 mobile-filter">
                      <div className="flex items-center cursor-pointer" onClick={() => setShowFilter(true)}>
                        <BsFilterLeft fontSize={"22px"}/>
                        <p>Filter</p>
                      </div>
                      <div className="border border-[#B6B6B6] px-3 py-2 flex items-center justify-between rounded-full w-[40%]">
                        <input type="text" placeholder="Search" className="outline-none w-[100%] bg-transparent" onChange={e => setSearchText(e.target.value)} />
                        <IoIosSearch className="text-[#B6B6B6] text-[22px]"/>
                      </div>
                    </div>
                    <div className="flex items-center justify-between desktop-filter mb-4">
                        <h1 className="font-[600] text-[24px] text-primary-color">All Products</h1>
                        <div className="flex items-center gap-1 py-1 px-2 rounded-full cursor-pointer text-[12px] relative w-[40%]">
                          <div className="border border-[#B6B6B6] px-3 py-2 flex items-center justify-between rounded-full w-full">
                            <input type="text" placeholder="Search" className="outline-none w-[100%]" onChange={e => setSearchText(e.target.value)} />
                            <IoIosSearch className="text-[#B6B6B6] text-[22px]"/>
                          </div>
                        </div>
                    </div>
                    {
                      loader ? 
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 md:gap-5 gap-3">
                        {
                          [1,1,1,1,1].map((_, index) => (
                            <SkeletonLoader key={index} />
                          ))
                        }
                      </div>
                      : allProducts?.length > 0 ? 
                        <CategoryProductPageCard allProducts={allProducts} searchText={searchText}/>
                      : 
                        <p className='text-center text-gray-500 py-8'>No products found for "{name}"</p>
                    }
                </div>
            </div>
          </div>

        <div className="lg:px-12 px-6 py-4 lg:py-8" id="body">
          <div className="flex items-center justify-between">
            <h1 className="font-[600] text-[24px] mb-4 mt-5 text-primary-color">You might also like</h1>
            <div className="flex items-center gap-2 py-1 px-2 rounded-full cursor-pointer text-[12px]" style={{ border:"1px solid gray" }} onClick={() => navigate('/categories')}>
              <p>See all</p>
              <GoArrowRight />
            </div>
          </div>
          <CategoriesProductPageDown allProducts={allProducts}/>
          {
            loader && 
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 md:gap-5 gap-3">
              {
                [1,1,1,1,1].map(() => (
                  <SkeletonLoader />
                ))
              }
            </div>
          }
        </div>
    </div>
  )
}

export default CategoryQuery