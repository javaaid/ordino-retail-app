import { 
  collection, 
  doc, 
  setDoc, 
  onSnapshot, 
  query, 
  orderBy, 
  limit, 
  Timestamp,
  serverTimestamp,
  getDocs
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { Product, Sale } from '../types';

export const syncProductToCloud = async (product: Product) => {
  try {
    const productRef = doc(db, 'products', String(product.id));
    await setDoc(productRef, {
      ...product,
      last_updated: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `products/${product.id}`);
  }
};

export const syncSaleToCloud = async (sale: any) => {
  try {
    const saleRef = doc(db, 'sales', sale.invoiceNumber);
    await setDoc(saleRef, {
      ...sale,
      timestamp: Timestamp.fromDate(new Date(sale.timestamp))
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `sales/${sale.invoiceNumber}`);
  }
};

export const subscribeToRealtimeSales = (callback: (sales: any[]) => void) => {
  const q = query(collection(db, 'sales'), orderBy('timestamp', 'desc'), limit(50));
  return onSnapshot(q, (snapshot) => {
    const sales = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      timestamp: doc.data().timestamp?.toDate().toISOString()
    }));
    callback(sales);
  }, (error) => {
    handleFirestoreError(error, OperationType.LIST, 'sales');
  });
};

export const subscribeToRealtimeProducts = (callback: (products: any[]) => void) => {
  const q = query(collection(db, 'products'));
  return onSnapshot(q, (snapshot) => {
    const products = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    callback(products);
  }, (error) => {
    handleFirestoreError(error, OperationType.LIST, 'products');
  });
};

export const performFullSync = async () => {
  // This would fetch all local data and push to cloud
  // For now, we'll just trigger it manually if needed
  console.log('Full sync initiated...');
};
