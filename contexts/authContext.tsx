import { auth, firestore } from "@/config/firebase";
import { AuthContextType, UserType } from "@/types"; 
import { createUserWithEmailAndPassword, onAuthStateChanged, signInWithEmailAndPassword } from "firebase/auth";
import { setDoc, doc, getDoc } from "firebase/firestore";
import { createContext, useState, useContext, useEffect } from "react";
import { useRouter } from "expo-router";
const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<UserType>(null);
  const router = useRouter();
useEffect(()=>{
const unsub = onAuthStateChanged(auth, (firebaseUser)=> {
  console.log("firebase user: ", firebaseUser);
    if(firebaseUser){
       setUser ({
        uid: firebaseUser?.uid,
        email: firebaseUser?.email,
        name: firebaseUser?.displayName
       });
       updateUserData(firebaseUser.uid);
       router.replace("/(tabs)");
    }else{
     // no user
     setUser(null); 
     router.replace("/(auth)/welcome");  
    }
});

return ()=> unsub();
},[]);
  const login = async (email: string, password: string) => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      return { success: true };
    } catch (error: any) {
      let msg = error.message;
      console.log("error message", msg);
      if(msg.includes("(auth/invalid-credential)")) msg ="Wrong Credentials";
      if(msg.includes("(auth/invalid-email)")) msg ="Invalid Email";
      return { success: false, msg };
    }
  };

  const register = async (email: string, password: string, name: string) => {
    try {
      // Fixed typo!
      let response = await createUserWithEmailAndPassword(
        auth,
        email, 
        password
      );
      await setDoc(doc(firestore, "users", response?.user?.uid), {
        name,
        email,
        uid: response?.user?.uid,
      });
      return { success: true };
    } catch (error: any) {
      let msg = error.message;
      console.log("error message", msg);
      if(msg.includes("(auth/email-already-in-use)")) msg ="An account with this email already exists";
      if(msg.includes("(auth/invalid-email)")) msg ="Invalid Email";
      return { success: false, msg };
    }
  };

  // Must return void ONLY to match AuthContextType
  const updateUserData = async (uid: string): Promise<void> => {
    try {
      const docRef = doc(firestore, "users", uid);
      const docsnap = await getDoc(docRef);

      if (docsnap.exists()) {
        const data = docsnap.data();
        const userData: UserType = {
          uid: data?.uid,
          email: data.email || null,
          name: data.name || null,
          image: data.image || null, 
        };
        setUser({ ...userData });
      }
    } catch (error: any) {
      // Log error only; DON'T return an object
      console.log('error:', error.message);
    }
  };

  const contextValue: AuthContextType = {
    user,
    setUser,
    login,
    register,
    updateUserData,
  };

  return (
    <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be wrapped inside AuthProvider");
  }
  return context;
};
