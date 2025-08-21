import { firestore } from "@/config/firebase";
import { ResponseType, WalletType } from "@/types";
import { uploadFileToCloudinary } from "./imageService";
import { collection, deleteDoc, doc, getDocs, query, setDoc, where, writeBatch } from "firebase/firestore";

export const createOrUpdateWallet = async (
  walletData: Partial<WalletType>
): Promise<ResponseType> => {
  try {
    // Prepare object for saving
    let walletToSave = { ...walletData };

    // Upload image if provided
    if (walletData.image) {
      const imageUploadRes = await uploadFileToCloudinary(walletData.image, "wallets");
      if (!imageUploadRes.success) {
        return {
          success: false,
          msg: imageUploadRes.msg || "Failed to upload wallet icon",
        };
      }
      walletToSave.image = imageUploadRes.data;
    }

    // If new wallet, initialize default fields
    if (!walletData?.id) {
      walletToSave.amount = 0;
      walletToSave.totalIncome = 0;
      walletToSave.totalExpenses = 0;
      walletToSave.created = new Date();
    }

    let walletRef;

    if (walletData?.id) {
      // Updating existing document
      walletRef = doc(firestore, "wallets", walletData.id);
    } else {
      // Creating a new document with auto-generated ID
      walletRef = doc(collection(firestore, "wallets"));
    }

    // Merge: true ensures only provided fields are updated
    await setDoc(walletRef, walletToSave, { merge: true });

    return {
      success: true,
      data: { ...walletToSave, id: walletRef.id },
    };

  } catch (error: any) {
    console.error("Error creating or updating wallet:", error);
    return { success: false, msg: error.message || "An unknown error occurred" };
  }
};
export const deleteWallet = async(walletId: string): Promise<ResponseType> =>{
  try{
    const walletRef=doc(firestore,"wallets", walletId);
    await deleteDoc(walletRef);
    //todo:delete all transcations related to this wallet
    return{success: true, msg:"Wallet deleted successfully"};

  }catch(err:any){
    console.log('error deleting wallet:', err);
    return{success: false, msg: err.message}

  }
};
export const deleteTransactionByWalletId = async (
  walletId: string
): Promise<ResponseType> => {
  try {
    let hasMoreTransactions = true;

    while (hasMoreTransactions) {
      const transactionsQuery = query(
        collection(firestore, "transactions"),
        where("walletId", "==", walletId)
      );

      const transactionsSnapshot = await getDocs(transactionsQuery);
      if (transactionsSnapshot.size === 0) {
        hasMoreTransactions = false;
        break;
      }

      const batch = writeBatch(firestore);
      transactionsSnapshot.forEach((transactionDoc) => {
        batch.delete(transactionDoc.ref);
      });

      await batch.commit();
      console.log(`${transactionsSnapshot.size} transactions deleted in this batch`);
    }

    return {
      success: true,
      msg: "All transactions deleted successfully",
    };

  } catch (err: any) {
    console.log("error deleting transactions:", err);
    return { success: false, msg: err.message };
  }
};

