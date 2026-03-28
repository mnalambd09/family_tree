import React, { useState, useRef, useEffect, ErrorInfo, ReactNode } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User, Users, X, Calendar, Heart, Info, ChevronRight, ChevronDown, 
  Plus, ZoomIn, ZoomOut, RotateCcw, Trash2, LogIn, LogOut, Camera, AlertCircle, Upload, Loader2, Edit2,
  MapPin, Phone, GraduationCap, Link, Activity
} from 'lucide-react';
import { 
  auth, db, googleProvider, signInWithPopup, signOut, onAuthStateChanged,
  collection, doc, setDoc, updateDoc, deleteDoc, onSnapshot, query, orderBy, addDoc, serverTimestamp,
  storage, ref, uploadBytes, getDownloadURL
} from './firebase';

// Types
export interface Person {
  id: string;
  name: string;
  birthDate?: string;
  relation: string;
  bio?: string;
  photoUrl?: string;
  spouse?: string;
  parentId?: string;
  createdBy?: string;
  children?: Person[];
  location?: string;
  mobile?: string;
  education?: string;
  socialLink?: string;
  status?: 'alive' | 'deceased';
}

// Error Boundary
interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorInfo: string | null;
}

class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorInfo: null };
  }

  static getDerivedStateFromError(error: any): ErrorBoundaryState {
    return { hasError: true, errorInfo: error.message || 'Unknown error' };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("ErrorBoundary caught an error", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-cream p-8">
          <div className="bg-white p-10 rounded-[40px] shadow-2xl max-w-md text-center">
            <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-6" />
            <h2 className="text-2xl font-bold mb-4">Something went wrong</h2>
            <p className="text-gray-600 mb-8">{this.state.errorInfo}</p>
            <button 
              onClick={() => window.location.reload()}
              className="px-8 py-3 bg-olive text-white rounded-full font-bold shadow-lg"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// Firestore Error Handler
const handleFirestoreError = (error: any, operation: string, path: string) => {
  const errInfo = {
    error: error.message,
    operationType: operation,
    path,
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
    }
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
};

const PersonCard = ({ 
  person, 
  onSelect, 
  onAddChild,
  onEdit,
  onDelete,
  canEdit
}: { 
  person: Person; 
  onSelect: (p: Person) => void;
  onAddChild: (parentId: string) => void;
  onEdit: (p: Person) => void;
  onDelete: (id: string) => void;
  canEdit: boolean;
}) => {
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <div className="flex flex-col items-center">
      <motion.div className="relative group">
        <div 
          onClick={() => onSelect(person)}
          className="w-52 p-5 bg-white rounded-[32px] shadow-sm border border-black/5 cursor-pointer hover:shadow-xl transition-all duration-500 flex flex-col items-center text-center group"
        >
          <div className="w-20 h-20 rounded-full bg-olive/10 flex items-center justify-center mb-4 overflow-hidden group-hover:bg-olive/20 transition-all duration-500 transform group-hover:scale-110">
            {person.photoUrl ? (
              <img src={person.photoUrl} alt={person.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            ) : (
              <User className="w-10 h-10 text-olive" />
            )}
          </div>
          <h3 className="font-bold text-xl leading-tight mb-1">{person.name}</h3>
          <p className="text-[10px] uppercase tracking-[0.2em] text-olive/60 font-sans font-bold mb-2">{person.relation}</p>
          
          <div className="flex flex-col gap-1 items-center text-[11px] text-olive/50 font-sans">
            {person.birthDate && (
              <div className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                <span>{person.birthDate}</span>
              </div>
            )}
            {person.location && (
              <div className="flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                <span>{person.location}</span>
              </div>
            )}
            {person.status === 'deceased' && (
              <div className="mt-1 px-2 py-0.5 bg-red-50 text-red-400 rounded-full text-[9px] font-bold uppercase tracking-wider">
                Deceased
              </div>
            )}
          </div>

          {person.spouse && (
            <div className="mt-3 flex items-center gap-1.5 bg-rose-50/50 px-3 py-1 rounded-full text-[10px] font-bold text-rose-500/80 border border-rose-100/50">
              <Heart className="w-3 h-3 fill-rose-400" />
              <span>{person.spouse}</span>
            </div>
          )}
          
          {canEdit && (
            <div className="mt-4 flex gap-2">
              <button 
                onClick={(e) => { e.stopPropagation(); onAddChild(person.id); }}
                className="p-2 rounded-full bg-olive/10 text-olive hover:bg-olive hover:text-white transition-all shadow-sm"
                title="Add Child"
              >
                <Plus className="w-4 h-4" />
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); onEdit(person); }}
                className="p-2 rounded-full bg-blue-50 text-blue-400 hover:bg-blue-500 hover:text-white transition-all shadow-sm"
                title="Edit Member"
              >
                <Edit2 className="w-4 h-4" />
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); onDelete(person.id); }}
                className="p-2 rounded-full bg-red-50 text-red-400 hover:bg-red-500 hover:text-white transition-all shadow-sm"
                title="Delete Member"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {person.children && person.children.length > 0 && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsExpanded(!isExpanded);
            }}
            className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-8 h-8 bg-white rounded-full border border-black/5 shadow-md flex items-center justify-center hover:bg-olive hover:text-white transition-all z-20"
          >
            {isExpanded ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
          </button>
        )}
      </motion.div>

      <AnimatePresence>
        {isExpanded && person.children && person.children.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-16 flex gap-40 relative flex-nowrap items-start"
          >
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-16 bg-olive/20" />
            {person.children.map((child, idx) => (
              <div key={child.id} className="relative pt-16">
                {person.children!.length > 1 && (
                  <div className={`absolute top-0 h-px bg-olive/20 ${idx === 0 ? 'left-1/2 right-0' : idx === person.children!.length - 1 ? 'left-0 right-1/2' : 'left-0 right-0'}`} />
                )}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-16 bg-olive/20" />
                <PersonCard person={child} onSelect={onSelect} onAddChild={onAddChild} onEdit={onEdit} onDelete={onDelete} canEdit={canEdit} />
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const MemberFormModal = ({ 
  onClose, 
  onSave, 
  initialData, 
  members = [],
  title = "Add Family Member" 
}: { 
  onClose: () => void; 
  onSave: (data: Partial<Person>) => void;
  initialData?: Partial<Person>;
  members?: Person[];
  title?: string;
}) => {
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    relation: initialData?.relation || '',
    birthDate: initialData?.birthDate || '',
    spouse: initialData?.spouse || '',
    bio: initialData?.bio || '',
    photoUrl: initialData?.photoUrl || '',
    location: initialData?.location || '',
    mobile: initialData?.mobile || '',
    education: initialData?.education || '',
    socialLink: initialData?.socialLink || '',
    status: initialData?.status || 'alive',
    parentId: initialData?.parentId || ''
  });
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Basic validation
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert('File size should be less than 5MB.');
      return;
    }

    setIsUploading(true);
    try {
      const storageRef = ref(storage, `family-photos/${Date.now()}-${file.name}`);
      const snapshot = await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(snapshot.ref);
      setFormData(prev => ({ ...prev, photoUrl: downloadURL }));
    } catch (error) {
      console.error("Upload failed", error);
      alert("Failed to upload image. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSave = () => {
    if (!formData.name.trim()) {
      alert("Please enter a name (নাম দিন)");
      return;
    }
    if (!formData.relation.trim()) {
      alert("Please enter a relation (সম্পর্ক দিন)");
      return;
    }
    onSave(formData);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 backdrop-blur-md" onClick={onClose}>
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-white w-full max-w-md rounded-[40px] p-10 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-3xl font-bold mb-8">{title}</h2>
        <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
          <div>
            <label className="block text-xs font-sans font-bold uppercase tracking-widest text-olive/40 mb-2">Full Name</label>
            <input type="text" className="w-full px-5 py-3 rounded-2xl bg-olive/5 border border-olive/10 focus:outline-none focus:ring-2 focus:ring-olive/20 font-sans" placeholder="e.g. John Doe" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-sans font-bold uppercase tracking-widest text-olive/40 mb-2">Relation</label>
              <input type="text" className="w-full px-5 py-3 rounded-2xl bg-olive/5 border border-olive/10 focus:outline-none focus:ring-2 focus:ring-olive/20 font-sans" placeholder="e.g. Son" value={formData.relation} onChange={(e) => setFormData({...formData, relation: e.target.value})} />
            </div>
            <div>
              <label className="block text-xs font-sans font-bold uppercase tracking-widest text-olive/40 mb-2">Birth Date</label>
              <input type="text" className="w-full px-5 py-3 rounded-2xl bg-olive/5 border border-olive/10 focus:outline-none focus:ring-2 focus:ring-olive/20 font-sans" placeholder="e.g. 15 Jan 1995" value={formData.birthDate} onChange={(e) => setFormData({...formData, birthDate: e.target.value})} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-sans font-bold uppercase tracking-widest text-olive/40 mb-2">Location</label>
              <div className="relative">
                <input type="text" className="w-full px-5 py-3 rounded-2xl bg-olive/5 border border-olive/10 focus:outline-none focus:ring-2 focus:ring-olive/20 font-sans" placeholder="e.g. Dhaka" value={formData.location} onChange={(e) => setFormData({...formData, location: e.target.value})} />
                <MapPin className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/30" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-sans font-bold uppercase tracking-widest text-olive/40 mb-2">Mobile Number</label>
              <div className="relative">
                <input type="text" className="w-full px-5 py-3 rounded-2xl bg-olive/5 border border-olive/10 focus:outline-none focus:ring-2 focus:ring-olive/20 font-sans" placeholder="e.g. 017..." value={formData.mobile} onChange={(e) => setFormData({...formData, mobile: e.target.value})} />
                <Phone className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/30" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-sans font-bold uppercase tracking-widest text-olive/40 mb-2">Education</label>
              <div className="relative">
                <input type="text" className="w-full px-5 py-3 rounded-2xl bg-olive/5 border border-olive/10 focus:outline-none focus:ring-2 focus:ring-olive/20 font-sans" placeholder="e.g. BSc in CSE" value={formData.education} onChange={(e) => setFormData({...formData, education: e.target.value})} />
                <GraduationCap className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/30" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-sans font-bold uppercase tracking-widest text-olive/40 mb-2">Status</label>
              <select 
                className="w-full px-5 py-3 rounded-2xl bg-olive/5 border border-olive/10 focus:outline-none focus:ring-2 focus:ring-olive/20 font-sans appearance-none"
                value={formData.status}
                onChange={(e) => setFormData({...formData, status: e.target.value as 'alive' | 'deceased'})}
              >
                <option value="alive">Alive (জীবিত)</option>
                <option value="deceased">Deceased (মৃত)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-sans font-bold uppercase tracking-widest text-olive/40 mb-2">Social Link</label>
            <div className="relative">
              <input type="text" className="w-full px-5 py-3 rounded-2xl bg-olive/5 border border-olive/10 focus:outline-none focus:ring-2 focus:ring-olive/20 font-sans" placeholder="e.g. facebook.com/profile" value={formData.socialLink} onChange={(e) => setFormData({...formData, socialLink: e.target.value})} />
              <Link className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/30" />
            </div>
          </div>
          
          <div>
            <label className="block text-xs font-sans font-bold uppercase tracking-widest text-olive/40 mb-2">Profile Photo</label>
            <div className="flex flex-col gap-3">
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-32 rounded-2xl border-2 border-dashed border-olive/20 bg-olive/5 flex flex-col items-center justify-center cursor-pointer hover:bg-olive/10 transition-all group overflow-hidden relative"
              >
                {formData.photoUrl ? (
                  <>
                    <img src={formData.photoUrl} alt="Preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      <Upload className="w-6 h-6 text-white" />
                    </div>
                  </>
                ) : isUploading ? (
                  <Loader2 className="w-8 h-8 text-olive animate-spin" />
                ) : (
                  <>
                    <Upload className="w-8 h-8 text-olive/30 mb-2 group-hover:text-olive/50 transition-colors" />
                    <span className="text-[10px] font-sans font-bold uppercase tracking-widest text-olive/40">Upload Image</span>
                  </>
                )}
              </div>
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*" 
                onChange={handleFileChange} 
              />
              <div className="relative">
                <input type="text" className="w-full px-5 py-3 rounded-2xl bg-olive/5 border border-olive/10 focus:outline-none focus:ring-2 focus:ring-olive/20 font-sans text-xs" placeholder="Or paste image URL here..." value={formData.photoUrl} onChange={(e) => setFormData({...formData, photoUrl: e.target.value})} />
                <Camera className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/30" />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-sans font-bold uppercase tracking-widest text-olive/40 mb-2">Spouse Name (Optional)</label>
            <input type="text" className="w-full px-5 py-3 rounded-2xl bg-olive/5 border border-olive/10 focus:outline-none focus:ring-2 focus:ring-olive/20 font-sans" placeholder="e.g. Jane Doe" value={formData.spouse} onChange={(e) => setFormData({...formData, spouse: e.target.value})} />
          </div>
          <div>
            <label className="block text-xs font-sans font-bold uppercase tracking-widest text-olive/40 mb-2">Parent (Optional)</label>
            <select 
              className="w-full px-5 py-3 rounded-2xl bg-olive/5 border border-olive/10 focus:outline-none focus:ring-2 focus:ring-olive/20 font-sans appearance-none"
              value={formData.parentId}
              onChange={(e) => setFormData({...formData, parentId: e.target.value})}
            >
              <option value="">No Parent (Root Member)</option>
              {members.filter(m => m.id !== initialData?.id).map(m => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-sans font-bold uppercase tracking-widest text-olive/40 mb-2">Short Bio</label>
            <textarea className="w-full px-5 py-3 rounded-2xl bg-olive/5 border border-olive/10 focus:outline-none focus:ring-2 focus:ring-olive/20 font-sans h-24 resize-none" placeholder="Tell their story..." value={formData.bio} onChange={(e) => setFormData({...formData, bio: e.target.value})} />
          </div>
        </div>
        <div className="mt-10 flex gap-4">
          <button onClick={onClose} className="flex-1 py-4 font-sans font-bold text-olive/60 hover:text-olive transition-colors">Cancel</button>
          <button 
            onClick={handleSave} 
            disabled={isUploading}
            className={`flex-1 py-4 ${isUploading ? 'bg-olive/50 cursor-not-allowed' : 'bg-olive hover:bg-olive/90'} text-white rounded-full font-sans font-bold transition-all shadow-lg shadow-olive/20`}
          >
            {isUploading ? 'Uploading...' : 'Save Member'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [familyMembers, setFamilyMembers] = useState<Person[]>([]);
  const [rootMembers, setRootMembers] = useState<Person[]>([]);
  const [selectedPerson, setSelectedPerson] = useState<Person | null>(null);
  const [addingChildTo, setAddingChildTo] = useState<string | null>(null);
  const [editingMember, setEditingMember] = useState<Person | null>(null);
  const [zoom, setZoom] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setIsAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // Connection Test
  useEffect(() => {
    const testConnection = async () => {
      try {
        const { getDocFromServer } = await import('firebase/firestore');
        await getDocFromServer(doc(db, 'familyMembers', 'connection-test'));
      } catch (err: any) {
        if (err.message?.includes('the client is offline')) {
          setError("You appear to be offline. Please check your internet connection.");
        }
      }
    };
    testConnection();
  }, []);

  // Firestore Listener
  useEffect(() => {
    const q = query(collection(db, 'familyMembers'), orderBy('createdAt', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const members = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Person[];
      setFamilyMembers(members);
      
      // Build tree structure
      if (members.length > 0) {
        const memberMap = new Map<string, Person>();
        members.forEach(m => memberMap.set(m.id, { ...m, children: [] }));
        
        const roots: Person[] = [];
        memberMap.forEach(m => {
          if (m.parentId && memberMap.has(m.parentId)) {
            memberMap.get(m.parentId)!.children!.push(m);
          } else {
            roots.push(m);
          }
        });
        setRootMembers(roots);
      } else {
        setRootMembers([]);
      }
      setIsLoading(false);
      setError(null);
    }, (err) => {
      console.error("Firestore error:", err);
      setError("Failed to load family data. Please check your connection or permissions.");
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  const handleLogout = () => signOut(auth);

  const updateMember = async (id: string, data: Partial<Person>) => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'familyMembers', id), data);
      setEditingMember(null);
    } catch (error) {
      handleFirestoreError(error, 'update', `familyMembers/${id}`);
    }
  };

  const addChild = async (parentId: string | null, data: Partial<Person>) => {
    if (!user) return;
    try {
      await addDoc(collection(db, 'familyMembers'), {
        ...data,
        parentId,
        createdBy: user.uid,
        createdAt: serverTimestamp()
      });
      setAddingChildTo(null);
    } catch (error) {
      handleFirestoreError(error, 'create', 'familyMembers');
    }
  };

  const deleteMember = async (id: string) => {
    if (!user) return;
    // Check if member has children
    const hasChildren = familyMembers.some(m => m.parentId === id);
    if (hasChildren) {
      alert("Cannot delete a member who has children. Delete the children first.");
      return;
    }
    try {
      await deleteDoc(doc(db, 'familyMembers', id));
    } catch (error) {
      handleFirestoreError(error, 'delete', `familyMembers/${id}`);
    }
  };

  const handleZoom = (delta: number) => setZoom(prev => Math.min(Math.max(prev + delta, 0.3), 2));
  const resetView = () => { setZoom(1); setPosition({ x: 0, y: 0 }); };

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-cream overflow-hidden relative">
        {/* Header */}
        <header className="fixed top-0 left-0 right-0 z-40 pt-12 pb-8 px-8 flex justify-between items-start pointer-events-none">
          <div className="text-left pointer-events-auto">
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/80 backdrop-blur-md rounded-full mb-4 border border-black/5 shadow-sm">
              <Users className="w-4 h-4 text-olive" />
              <span className="text-[10px] font-sans font-bold uppercase tracking-[0.2em] text-olive">Family Heritage Explorer</span>
            </motion.div>
            <h1 className="text-5xl font-bold tracking-tight">The Family Legacy</h1>
            {user && (
              <p className="mt-2 text-xs font-sans font-bold text-olive/40 uppercase tracking-widest">
                Click on a member to see details or use the buttons to add children
              </p>
            )}
          </div>

          <div className="pointer-events-auto flex gap-4 items-center">
            {user && rootMembers.length > 0 && (
              <button 
                onClick={() => setAddingChildTo('root')} 
                className="flex items-center gap-2 px-5 py-2.5 bg-white/80 backdrop-blur-md text-olive border border-black/5 rounded-full font-sans font-bold text-xs hover:bg-olive hover:text-white transition-all shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>Add Member</span>
              </button>
            )}
            {user ? (
              <div className="flex items-center gap-4 bg-white/80 backdrop-blur-md p-2 pl-4 rounded-full border border-black/5 shadow-sm">
                <div className="text-right">
                  <p className="text-[10px] font-sans font-bold uppercase tracking-widest text-olive/40">Logged in as</p>
                  <p className="text-xs font-bold">{user.displayName}</p>
                </div>
                <button onClick={handleLogout} className="p-3 bg-olive/10 text-olive rounded-full hover:bg-olive hover:text-white transition-all">
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <button onClick={handleLogin} className="flex items-center gap-3 px-6 py-3 bg-olive text-white rounded-full font-sans font-bold hover:bg-olive/90 transition-all shadow-lg shadow-olive/20">
                <LogIn className="w-5 h-5" />
                <span>Login to Edit</span>
              </button>
            )}
          </div>
        </header>

        {/* Controls */}
        <div className="fixed bottom-12 left-1/2 -translate-x-1/2 z-40 flex items-center gap-4 bg-white/80 backdrop-blur-xl p-3 rounded-[32px] border border-black/5 shadow-2xl">
          <button onClick={() => handleZoom(0.1)} className="p-3 rounded-2xl hover:bg-olive/10 text-olive transition-all"><ZoomIn className="w-5 h-5" /></button>
          <div className="w-px h-6 bg-olive/10" />
          <button onClick={() => handleZoom(-0.1)} className="p-3 rounded-2xl hover:bg-olive/10 text-olive transition-all"><ZoomOut className="w-5 h-5" /></button>
          <div className="w-px h-6 bg-olive/10" />
          <button onClick={resetView} className="p-3 rounded-2xl hover:bg-olive/10 text-olive transition-all"><RotateCcw className="w-5 h-5" /></button>
          <div className="w-px h-6 bg-olive/10" />
          <div className="px-4 font-sans font-bold text-xs text-olive/40">{Math.round(zoom * 100)}%</div>
        </div>

        {/* Tree Canvas */}
        <main className="w-full h-screen cursor-grab active:cursor-grabbing overflow-hidden" onMouseDown={(e) => {
          const startX = e.pageX - position.x;
          const startY = e.pageY - position.y;
          const handleMouseMove = (moveEvent: MouseEvent) => setPosition({ x: moveEvent.pageX - startX, y: moveEvent.pageY - startY });
          const handleMouseUp = () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
          };
          window.addEventListener('mousemove', handleMouseMove);
          window.addEventListener('mouseup', handleMouseUp);
        }}>
          <motion.div className="w-full h-full flex items-center justify-center" animate={{ scale: zoom, x: position.x, y: position.y }} transition={{ type: 'spring', damping: 25, stiffness: 120 }}>
            <div className="p-40">
              {error ? (
                <div className="flex flex-col items-center gap-4 text-center max-w-xs">
                  <AlertCircle className="w-12 h-12 text-red-400" />
                  <p className="font-sans font-bold text-red-400 uppercase tracking-widest text-xs">{error}</p>
                  <button onClick={() => window.location.reload()} className="px-6 py-2 bg-olive/10 text-olive rounded-full text-xs font-bold">Retry</button>
                </div>
              ) : !isAuthReady || isLoading ? (
                <div className="flex flex-col items-center gap-4">
                  <div className="w-12 h-12 border-4 border-olive border-t-transparent rounded-full animate-spin" />
                  <p className="font-sans font-bold text-olive/40 uppercase tracking-widest text-xs">
                    {!isAuthReady ? 'Checking Authentication...' : 'Loading Heritage...'}
                  </p>
                </div>
              ) : rootMembers.length > 0 ? (
                <div className="flex gap-40 items-start justify-center min-w-max">
                  {rootMembers.map(root => (
                    <PersonCard 
                      key={root.id} 
                      person={root} 
                      onSelect={setSelectedPerson} 
                      onAddChild={setAddingChildTo} 
                      onEdit={setEditingMember} 
                      onDelete={deleteMember} 
                      canEdit={!!user} 
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center">
                  <div className="w-24 h-24 bg-olive/10 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Users className="w-12 h-12 text-olive" />
                  </div>
                  <h2 className="text-3xl font-bold mb-4">Start Your Family Tree</h2>
                  <p className="text-olive/60 mb-8 max-w-xs mx-auto">No members found. Login and add the first member to begin your legacy.</p>
                  {user && (
                    <button onClick={() => setAddingChildTo('root')} className="px-8 py-4 bg-olive text-white rounded-full font-bold shadow-lg shadow-olive/20 hover:scale-105 transition-transform">
                      Add First Member
                    </button>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </main>

        {/* Modals */}
        <AnimatePresence>
          {selectedPerson && (
            <PersonModal 
              person={selectedPerson} 
              onClose={() => setSelectedPerson(null)} 
              onAddChild={setAddingChildTo}
              onEdit={setEditingMember}
              canEdit={!!user}
            />
          )}
          {addingChildTo && (
            <MemberFormModal 
              onClose={() => setAddingChildTo(null)}
              onSave={(data) => addChild(data.parentId || (addingChildTo === 'root' ? null : addingChildTo), data)}
              members={familyMembers}
              initialData={{ parentId: addingChildTo === 'root' ? '' : addingChildTo }}
              title="Add Family Member"
            />
          )}
          {editingMember && (
            <MemberFormModal 
              onClose={() => setEditingMember(null)}
              onSave={(data) => updateMember(editingMember.id, data)}
              members={familyMembers}
              initialData={editingMember}
              title="Edit Family Member"
            />
          )}
        </AnimatePresence>
      </div>
    </ErrorBoundary>
  );
}

const PersonModal = ({ person, onClose, onAddChild, onEdit, canEdit }: { person: Person; onClose: () => void; onAddChild: (id: string) => void; onEdit: (p: Person) => void; canEdit: boolean }) => {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/20 backdrop-blur-sm" onClick={onClose}>
      <motion.div initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 20 }} className="bg-white w-full max-w-lg rounded-[40px] overflow-hidden shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="relative h-48 bg-olive/10 flex items-center justify-center overflow-hidden">
          {person.photoUrl ? (
            <img src={person.photoUrl} alt={person.name} className="w-full h-full object-cover opacity-50 blur-sm" referrerPolicy="no-referrer" />
          ) : null}
          <button onClick={onClose} className="absolute top-6 right-6 p-2 rounded-full bg-white/50 hover:bg-white transition-colors z-10">
            <X className="w-5 h-5" />
          </button>
          <div className="w-24 h-24 rounded-full bg-white flex items-center justify-center shadow-sm z-10 overflow-hidden">
            {person.photoUrl ? (
              <img src={person.photoUrl} alt={person.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            ) : (
              <User className="w-12 h-12 text-olive" />
            )}
          </div>
        </div>
        <div className="p-10">
          <div className="flex justify-between items-start mb-6">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h2 className="text-3xl font-bold">{person.name}</h2>
                {person.status === 'deceased' && (
                  <span className="px-2 py-0.5 bg-gray-100 text-gray-500 text-[10px] font-bold uppercase tracking-widest rounded-full">Deceased</span>
                )}
              </div>
              <p className="text-olive/60 font-sans font-semibold uppercase tracking-widest text-sm">{person.relation}</p>
            </div>
            {person.birthDate && (
              <div className="flex items-center gap-2 text-olive/40 font-sans text-sm">
                <Calendar className="w-4 h-4" />
                <span>Born {person.birthDate}</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4 mb-8">
            {person.location && (
              <div className="flex items-center gap-3 p-3 bg-olive/5 rounded-xl border border-olive/10">
                <MapPin className="w-4 h-4 text-olive/40" />
                <div>
                  <p className="text-[10px] font-sans font-bold uppercase tracking-wider text-olive/40">Location</p>
                  <p className="text-sm font-semibold">{person.location}</p>
                </div>
              </div>
            )}
            {person.mobile && (
              <div className="flex items-center gap-3 p-3 bg-olive/5 rounded-xl border border-olive/10">
                <Phone className="w-4 h-4 text-olive/40" />
                <div>
                  <p className="text-[10px] font-sans font-bold uppercase tracking-wider text-olive/40">Mobile</p>
                  <p className="text-sm font-semibold">{person.mobile}</p>
                </div>
              </div>
            )}
            {person.education && (
              <div className="flex items-center gap-3 p-3 bg-olive/5 rounded-xl border border-olive/10">
                <GraduationCap className="w-4 h-4 text-olive/40" />
                <div>
                  <p className="text-[10px] font-sans font-bold uppercase tracking-wider text-olive/40">Education</p>
                  <p className="text-sm font-semibold">{person.education}</p>
                </div>
              </div>
            )}
            {person.socialLink && (
              <a 
                href={person.socialLink.startsWith('http') ? person.socialLink : `https://${person.socialLink}`} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 bg-olive/5 rounded-xl border border-olive/10 hover:bg-olive/10 transition-colors"
              >
                <Link className="w-4 h-4 text-olive/40" />
                <div>
                  <p className="text-[10px] font-sans font-bold uppercase tracking-wider text-olive/40">Social</p>
                  <p className="text-sm font-semibold truncate max-w-[100px]">Profile</p>
                </div>
              </a>
            )}
          </div>

          {person.spouse && (
            <div className="flex items-center gap-3 mb-8 p-4 bg-olive/5 rounded-2xl border border-olive/10">
              <Heart className="w-5 h-5 text-red-400 fill-red-400" />
              <div>
                <p className="text-xs font-sans font-bold uppercase tracking-wider text-olive/40">Spouse</p>
                <p className="font-semibold">{person.spouse}</p>
              </div>
            </div>
          )}
          <div className="space-y-4">
            <h4 className="font-sans font-bold uppercase tracking-wider text-xs text-olive/40">Biography</h4>
            <p className="text-lg leading-relaxed italic text-gray-700">"{person.bio || 'No biography available for this family member.'}"</p>
          </div>
          <div className="mt-10 flex gap-4">
            {canEdit && (
              <>
                <button 
                  onClick={() => { onClose(); onAddChild(person.id); }}
                  className="flex-1 py-4 bg-olive text-white rounded-full font-sans font-bold hover:bg-olive/90 transition-all shadow-lg shadow-olive/20 flex items-center justify-center gap-2"
                >
                  <Plus className="w-5 h-5" />
                  <span>Add Child</span>
                </button>
                <button 
                  onClick={() => { onClose(); onEdit(person); }}
                  className="flex-1 py-4 bg-blue-500 text-white rounded-full font-sans font-bold hover:bg-blue-600 transition-all shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2"
                >
                  <Edit2 className="w-5 h-5" />
                  <span>Edit</span>
                </button>
              </>
            )}
            {!canEdit && <button onClick={onClose} className="flex-1 py-4 bg-olive text-white rounded-full font-sans font-bold hover:bg-olive/10 transition-all">Close Details</button>}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
