export interface ActivityApplication {
    id: string;
    submittedAt: Date;
    shopnInfo: {
        shopName: string;
        contactPerson: string;
        contactPhone: string;
        mainCategory: string;
    };
    productInfo: {
        productName: string;
        sellingPoint: string;
        categoryId: string;
        productImgs: string[]; // URLs or Base64 (simplified for now)
        origin: string;
        stockQty: number;
        spec: string;
        logisticsCompany: string;
    };
    priceInfo: {
        marketPrice: number;
        supplyPrice: number;
        activityPrice: number;
        priceComparisonImgs: string[];
        // commission is calculated: activityPrice - supplyPrice
        afterSalesPolicy: string;
    };
    status: 'PENDING' | 'APPROVED' | 'REJECTED';
}
