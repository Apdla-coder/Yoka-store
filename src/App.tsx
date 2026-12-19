import React from 'react';
import { FileCard } from './kit';
import { CartProvider } from './cart';
import { CatalogueProvider } from './data/useCatalogue';
import { View } from './Reel';

export function App() {
    return (
        <FileCard lang="ar" dir="rtl">
            <div className="yoka-page" id="yoka-top" dir="rtl" lang="ar">
                <CatalogueProvider>
                    <CartProvider>
                        <View />
                    </CartProvider>
                </CatalogueProvider>
            </div>
        </FileCard>
    );
}
