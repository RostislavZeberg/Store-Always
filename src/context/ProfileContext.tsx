"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { toggleEnterLogIn } from "@/store/slices/logInSlice";
import type { Address, PaymentCard, UserData } from "@/types/profileTypes";

interface ProfileContextType {
  userData: UserData | null;
  addresses: Address[];
  paymentCards: PaymentCard[];
  isLoading: boolean;
  isEditing: boolean;
  activeTab: string;
  isMobileMenuOpen: boolean;
  message: string;

  // Actions
  setActiveTab: (tab: string) => void;
  setIsMobileMenuOpen: (open: boolean) => void;
  setIsEditing: (editing: boolean) => void;
  setMessage: (msg: string) => void;
  updateUserData: (data: Partial<UserData>) => void;
  logout: () => void;
  deleteAccount: () => void;

  // Addresses
  addAddress: (address: Omit<Address, "id">) => void;
  updateAddress: (id: string, address: Partial<Address>) => void;
  deleteAddress: (id: string) => void;

  // Cards
  addPaymentCard: (card: Omit<PaymentCard, "id">) => void;
  deletePaymentCard: (id: string) => void;
  setDefaultCard: (id: string) => void;
}

const ProfileContext = createContext<ProfileContextType | undefined>(undefined);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const isEnterLogIn = useAppSelector((state) => state.logInSlice.isEnterLogIn);

  const [activeTab, setActiveTabState] = useState("profile");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [paymentCards, setPaymentCards] = useState<PaymentCard[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState("");

  // Загрузка данных из localStorage
  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      const storedData = localStorage.getItem("userData");
      const storedAddresses = localStorage.getItem("userAddresses");
      const storedCards = localStorage.getItem("userPaymentCards");

      if (storedData) {
        const parsed = JSON.parse(storedData);
        // НЕ загружаем пароль в состояние
        setUserData({ ...parsed, password: "" });
      }
      if (storedAddresses) setAddresses(JSON.parse(storedAddresses));
      if (storedCards) setPaymentCards(JSON.parse(storedCards));

      const tab = new URLSearchParams(window.location.search).get("tab");
      if (tab) setActiveTabState(tab);
    } catch (e) {
      console.error("Failed to load profile data", e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Редирект если не авторизован
  useEffect(() => {
    if (!isEnterLogIn && !isLoading) {
      router.push("/");
    }
  }, [isEnterLogIn, router, isLoading]);

  const setActiveTab = useCallback(
    (tab: string) => {
      setActiveTabState(tab);
      setIsMobileMenuOpen(false);
      router.replace(`/profile?tab=${tab}`, { scroll: false });
    },
    [router],
  );

  const updateUserData = useCallback((data: Partial<UserData>) => {
    setUserData((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, ...data };
      // НЕ сохраняем пароль в открытом виде
      const toSave = { ...updated, password: "" };
      try {
        localStorage.setItem("userData", JSON.stringify(toSave));
      } catch (e) {
        console.error("Failed to save user data", e);
      }
      return updated;
    });
  }, []);

  const logout = useCallback(() => {
    dispatch(toggleEnterLogIn());
    router.push("/");
  }, [dispatch, router]);

  const deleteAccount = useCallback(() => {
    if (typeof window === "undefined") return;
    if (window.confirm("Вы уверены, что хотите удалить свой профиль?")) {
      localStorage.removeItem("userData");
      localStorage.removeItem("userAddresses");
      localStorage.removeItem("userPaymentCards");
      dispatch(toggleEnterLogIn());
      router.push("/");
    }
  }, [dispatch, router]);

  // Addresses
  const addAddress = useCallback((address: Omit<Address, "id">) => {
    const newAddress = { ...address, id: Date.now().toString() };
    setAddresses((prev) => {
      const updated = [...prev, newAddress];
      localStorage.setItem("userAddresses", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const updateAddress = useCallback(
    (id: string, updatedAddress: Partial<Address>) => {
      setAddresses((prev) => {
        const updated = prev.map((addr) =>
          addr.id === id ? { ...addr, ...updatedAddress } : addr,
        );
        localStorage.setItem("userAddresses", JSON.stringify(updated));
        return updated;
      });
    },
    [],
  );

  const deleteAddress = useCallback((id: string) => {
    setAddresses((prev) => {
      const updated = prev.filter((addr) => addr.id !== id);
      localStorage.setItem("userAddresses", JSON.stringify(updated));
      return updated;
    });
  }, []);

  // Cards
  const addPaymentCard = useCallback((card: Omit<PaymentCard, "id">) => {
    const newCard = { ...card, id: Date.now().toString() };
    setPaymentCards((prev) => {
      const updated = [...prev, newCard];
      localStorage.setItem("userPaymentCards", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const deletePaymentCard = useCallback((id: string) => {
    setPaymentCards((prev) => {
      const updated = prev.filter((card) => card.id !== id);
      localStorage.setItem("userPaymentCards", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const setDefaultCard = useCallback((id: string) => {
    setPaymentCards((prev) => {
      const updated = prev.map((card) => ({
        ...card,
        isDefault: card.id === id,
      }));
      localStorage.setItem("userPaymentCards", JSON.stringify(updated));
      return updated;
    });
  }, []);

  return (
    <ProfileContext.Provider
      value={{
        userData,
        addresses,
        paymentCards,
        isLoading,
        isEditing,
        activeTab,
        isMobileMenuOpen,
        message,
        setActiveTab,
        setIsMobileMenuOpen,
        setIsEditing,
        setMessage,
        updateUserData,
        logout,
        deleteAccount,
        addAddress,
        updateAddress,
        deleteAddress,
        addPaymentCard,
        deletePaymentCard,
        setDefaultCard,
      }}
    >
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const context = useContext(ProfileContext);
  if (context === undefined) {
    throw new Error("useProfile must be used within a ProfileProvider");
  }
  return context;
}
