/**
 * @typedef {Object} Category
 * @property {number} [sortOrder] Display position, lowest first; natural Arabic name then ID breaks ties.
 * @property {string} [image] Category image URL.
 * @property {string} id
 * @property {string} nameEn
 * @property {string} nameAr
 */

/**
 * @typedef {Object} CookingOption
 * @property {string} id
 * @property {string} nameEn
 * @property {string} nameAr
 * @property {number} priceAdd
 * @property {boolean} isDefault
 */

/**
 * @typedef {Object} BilingualBullet
 * @property {string} nameEn
 * @property {string} nameAr
 */

/**
 * @typedef {Object} MenuItem
 * @property {number} [sortOrder] Position within category, independent of featured placement.
 * @property {string[]} [images] Ordered gallery; first image is the cover/default thumbnail.
 * @property {string} id
 * @property {string} nameEn
 * @property {string} nameAr
 * @property {number} price
 * @property {string} category
 * @property {string} image
 * @property {string} descriptionEn
 * @property {string} descriptionAr
 * @property {CookingOption[]} cookingOptions
 * @property {string[]} [availableExtras]
 * @property {string[]} [availableSizes]
 * @property {boolean} [inStock] Missing means available; false prevents new customer orders.
 * @property {boolean} [isFeatured] Featured items sort first.
 * @property {number} [featuredRank] Lowest first among featured items.
 * @property {Object.<string,number>} [sizeCalories]
 * @property {Object.<string,number>} [sizePrices] Full SAR price per attached size; overrides price and legacy additions.
 * @property {Object.<string,string>} [sizeImages] Size id to a URL in images; omitted sizes use the cover.
 * @property {Object.<string,number>} [sizePriceAdd] Legacy surcharge; Admin mirrors full size price minus cheapest size.
 * @property {number} calories Single-price kcal; cheapest-size mirror when sizes are enabled.
 * @property {BilingualBullet[]} [ingredients]
 * @property {string[]} [allergies]
 */

/**
 * @typedef {Object} SizeOption
 * @property {string} id
 * @property {string} nameEn
 * @property {string} nameAr
 * @property {number} priceAdd
 */

/**
 * @typedef {Object} AllergyOption
 * @property {string} id
 * @property {string} nameEn
 * @property {string} nameAr
 */

/**
 * @typedef {Object} ExtrasOption
 * @property {string} id
 * @property {string} nameEn
 * @property {string} nameAr
 * @property {number} price
 * @property {number} [calories]
 * @property {string[]} [allergyIds]
 */

/**
 * @typedef {Object} OfferItem
 * @property {string|null} sizeId Fixed bundle size ID; null for percentage offers (customer chooses) and unsized products.
 * @property {string} menuItemId
 * @property {string} nameEn
 * @property {string} nameAr
 * @property {number} qty
 */

/**
 * @typedef {Object} Offer
 * @property {string[]} [images] Ordered gallery; first image is also saved as image.
 * @property {"fixed"|"percentage"|"reward"} [pricingType] Defaults to fixed. Rewards are server-allocated, not bundles.
 * @property {boolean} [mobile] Missing means visible for legacy offers.
 * @property {boolean} [web] Missing means visible for legacy offers.
 * @property {number} [startsAt] Inclusive epoch milliseconds, for rewards.
 * @property {number} [endsAt] Exclusive epoch milliseconds.
 * @property {string[]} [branches] Empty means all branches.
 * @property {string} [productId]
 * @property {string|null} [sizeId]
 * @property {string|null} [cookingId]
 * @property {number} [minimum] Paid subtotal in SAR.
 * @property {number} [perPhone]
 * @property {number} [limit]
 * @property {number} [reserved]
 * @property {number} [redeemed]
 * @property {number} [wasted]
 * @property {number} [adjustment] Net manual consumption.
 * @property {number|null} discountPercent Percentage rate, greater than 0 and less than 100, up to 2 decimals; null for fixed bundles.
 * @property {string} id
 * @property {string} titleEn
 * @property {string} titleAr
 * @property {string} descriptionEn
 * @property {string} descriptionAr
 * @property {string} image
 * @property {string} discount
 * @property {number} originalPrice Derived regular total; starting total for percentage offers.
 * @property {number} offerPrice Fixed bundle price, or derived starting price for percentage offers (not the pricing authority).
 * @property {OfferItem[]} items
 * @property {boolean} isActive
 */

/**
 * @typedef {'pending' | 'preparing' | 'onTheWay' | 'delivered' | 'cancelled'} OrderStatus
 */

/**
 * @typedef {'card' | 'cash' | 'cardOnDelivery'} PaymentMethod
 */

/**
 * @typedef {Object} OrderItemOption
 * @property {string} id Stable catalog/option ID used for authoritative pricing.
 * @property {string} nameEn
 * @property {string} nameAr
 * @property {number} priceAdd
 */

/**
 * @typedef {Object} OrderItem
 * @property {string} [offerId]
 * @property {string} [rewardId] Read-only zero-price campaign line; omit from reorders.
 * @property {string} [offerGroupId]
 * @property {number} [offerQty]
 * @property {number} [offerLineIndex] Index of the configured offer row; rounding may split it into two unit-price lines.
 * @property {string} nameEn
 * @property {string} nameAr
 * @property {number} price
 * @property {number} quantity
 * @property {OrderItemOption} [selectedSize]
 * @property {OrderItemOption} [selectedCookingOption]
 * @property {OrderItemOption[]} [selectedExtras]
 * @property {number} subtotal
 */

/**
 * @typedef {Object} Order
 * @property {number} [revision] Server revision for optimistic order edits and status audits.
 * @property {number} [printRevision] Content version for initial print IDs.
 * @property {boolean} [printReviewRequired] Staff must review old paper and explicitly reprint after a prepared-order edit.
 * @property {Object} [preparationStartedAt] Server preparation timestamp; closes customer/cashier editing.
 * @property {Object} [posAlertAcknowledgedAt] Shared staff alert acknowledgement.
 * @property {string} id
 * @property {string} orderNumber
 * @property {string} [orderDate] Server-assigned YYYY-MM-DD in Asia/Riyadh; orderNumber starts at 1 per branch/day.
 * @property {string} [notes] Optional trimmed customer notes, max 500 characters.
 * @property {'driveThrough' | 'pickup'} [fulfillmentType] Missing means driveThrough; pickup has empty vehicle fields. For pickup, onTheWay means ready and delivered means collected.
 * @property {string} plateNumber
 * @property {string} carModel
 * @property {string} carColor
 * @property {PaymentMethod} paymentMethod
 * @property {number} [cashAmount]
 * @property {number} [changeAmount]
 * @property {OrderItem[]} items
 * @property {number} total
 * @property {OrderStatus} status
 * @property {string} restaurantId
 * @property {string} [restaurantName]
 * @property {string} [userId]
 * @property {import('firebase/firestore').Timestamp} createdAt
 * @property {import('firebase/firestore').Timestamp} updatedAt
 */

/**
 * @typedef {Object} Restaurant
 * @property {string} id
 * @property {string} nameEn
 * @property {string} nameAr
 * @property {string} address
 * @property {string} phone
 * @property {string} logoImage
 * @property {boolean} isActive
 */

/**
 * @typedef {Object} Customer
 * @property {string} uid
 * @property {string|null} email
 * @property {string|null} displayName
 * @property {string|null} photoURL
 * @property {import('firebase/firestore').Timestamp} createdAt
 */

/**
 * @typedef {'en' | 'ar'} Locale
 */

/**
 * @typedef {'ltr' | 'rtl'} Direction
 */

export {};
