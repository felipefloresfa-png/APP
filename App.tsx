import React, { useState, useEffect, useMemo, useCallback } from 'react';
import type { ChecklistItem, Category, Filter, Importance } from './types';
import PanelControl from './components/PanelControl';
import FormularioAgregarItem from './components/FormularioAgregarItem';
import BarraFiltros from './components/BarraFiltros';
import ListaCompras from './components/ListaCompras';
import ModalEditar from './components/ModalEditar';
import ModalSugerencias from './components/ModalSugerencias';
import { CATEGORIES_ORDER, CATEGORY_DETAILS } from './constants';
import { Importance as ImportanceEnum } from './types';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, onSnapshot, addDoc, updateDoc, deleteDoc, doc, query, orderBy, writeBatch } from 'firebase/firestore';
import { firebaseConfig } from './firebaseConfig';

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const itemsCollection = collection(db, 'items');

const App: React.FC = () => {
  // Hardcoded user names
  const userName = 'Felipe';
  const partnerName = 'Valeria';

  // State for current user, defaults to the first user
  const [currentUser, setCurrentUser] = useState<string>(userName);

  // State for checklist items and UI
  const [items, setItems] = useState<ChecklistItem[]>([]);
  const [filter, setFilter] = useState<Filter>('all');
  const [editingItem, setEditingItem] = useState<ChecklistItem | null>(null);
  const [isPredefinedModalOpen, setIsPredefinedModalOpen] = useState(false);


  // Load items from Firestore and listen for real-time updates
  useEffect(() => {
    const q = query(itemsCollection, orderBy('addedDate', 'desc'));
    
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const itemsData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as ChecklistItem));
      setItems(itemsData);
    }, (error) => {
      console.error("Error fetching items from Firestore: ", error);
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);
  
  const handleAddItem = useCallback(async (newItemData: { name: string; category: Category; price: number; importance: Importance }) => {
    if (!newItemData.name.trim() || !currentUser) return;

    const newItem: Omit<ChecklistItem, 'id'> = {
      name: newItemData.name.trim(),
      category: newItemData.category,
      price: newItemData.price,
      importance: newItemData.importance,
      completed: false,
      addedBy: currentUser,
      addedDate: new Date().toISOString(),
      completedBy: null,
      completedDate: null,
    };
    
    try {
      await addDoc(itemsCollection, newItem);
    } catch (e) {
      console.error("Error adding item to Firestore: ", e);
    }
  }, [currentUser]);

  const handleAddPredefinedItems = useCallback(async (itemsToAdd: { name: string; category: Category; importance: Importance }[]) => {
    const batch = writeBatch(db);
    
    itemsToAdd.forEach(item => {
      const newItemRef = doc(itemsCollection); // Create a new doc reference
      const newItemData: Omit<ChecklistItem, 'id'> = {
        name: item.name,
        category: item.category,
        price: 0,
        importance: item.importance,
        completed: false,
        addedBy: currentUser,
        addedDate: new Date().toISOString(),
        completedBy: null,
        completedDate: null,
      };
      batch.set(newItemRef, newItemData);
    });

    try {
      await batch.commit();
      setIsPredefinedModalOpen(false);
    } catch (e) {
      console.error("Error adding predefined items to Firestore: ", e);
    }
  }, [currentUser]);


  const handleToggleItem = useCallback(async (id: string) => {
    const itemToToggle = items.find(item => item.id === id);
    if (!itemToToggle) return;

    const itemRef = doc(db, 'items', id);
    try {
      await updateDoc(itemRef, {
        completed: !itemToToggle.completed,
        completedBy: !itemToToggle.completed ? currentUser : null,
        completedDate: !itemToToggle.completed ? new Date().toISOString() : null,
      });
    } catch (e) {
      console.error("Error toggling item in Firestore: ", e);
    }
  }, [currentUser, items]);

  const handleDeleteItem = useCallback(async (id: string) => {
    if (confirm('¿Eliminar este item?')) {
      const itemRef = doc(db, 'items', id);
      try {
        await deleteDoc(itemRef);
      } catch (e) {
        console.error("Error deleting item from Firestore: ", e);
      }
    }
  }, []);

  const handleSaveEdit = useCallback(async (updatedItem: ChecklistItem) => {
    const { id, ...itemData } = updatedItem;
    const itemRef = doc(db, 'items', id);
    try {
      await updateDoc(itemRef, itemData);
      setEditingItem(null);
    } catch (e) {
      console.error("Error updating item in Firestore: ", e);
    }
  }, []);

  const stats = useMemo(() => {
    const total = items.length;
    const completed = items.filter(i => i.completed).length;
    const totalPrice = items.reduce((sum, i) => sum + i.price, 0);
    const spentPrice = items.filter(i => i.completed).reduce((sum, i) => sum + i.price, 0);
    const importanceCounts = {
      high: items.filter(i => i.importance === ImportanceEnum.HIGH).length,
      medium: items.filter(i => i.importance === ImportanceEnum.MEDIUM).length,
      low: items.filter(i => i.importance === ImportanceEnum.LOW).length,
    }
    return { total, completed, totalPrice, spentPrice, importanceCounts };
  }, [items]);

  const categoryStats = useMemo(() => {
    return CATEGORIES_ORDER.map(categoryKey => {
      const itemsInCategory = items.filter(item => item.category === categoryKey);
      const total = itemsInCategory.length;
      const completed = itemsInCategory.filter(item => item.completed).length;
      return {
        key: categoryKey,
        ...CATEGORY_DETAILS[categoryKey],
        total,
        completed,
      };
    });
  }, [items]);


  const filteredItems = useMemo(() => {
    return items
      .filter(item => {
        if (filter === 'all') return true;
        if (filter === 'pending') return !item.completed;
        if (filter === 'completed') return item.completed;
        return item.category === filter;
      });
      // Sorting is now handled by the Firestore query
  }, [items, filter]);

  return (
    <div className="min-h-screen p-4 pb-20">
      <div className="max-w-4xl mx-auto">
        <PanelControl
          userName={userName}
          partnerName={partnerName}
          currentUser={currentUser}
          setCurrentUser={setCurrentUser}
          stats={stats}
          categoryStats={categoryStats}
        />
        
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <FormularioAgregarItem 
            onAddItem={handleAddItem} 
            onShowPredefined={() => setIsPredefinedModalOpen(true)}
          />
        </div>

        <BarraFiltros
          items={items}
          currentFilter={filter}
          onFilterChange={setFilter}
        />

        <ListaCompras
          items={filteredItems}
          onToggle={handleToggleItem}
          onDelete={handleDeleteItem}
          onEdit={setEditingItem}
          totalItems={items.length}
        />
      </div>

      {editingItem && (
        <ModalEditar
          item={editingItem}
          onSave={handleSaveEdit}
          onClose={() => setEditingItem(null)}
        />
      )}

      {isPredefinedModalOpen && (
        <ModalSugerencias
          onClose={() => setIsPredefinedModalOpen(false)}
          onAddItems={handleAddPredefinedItems}
        />
      )}
    </div>
  );
};

export default App;