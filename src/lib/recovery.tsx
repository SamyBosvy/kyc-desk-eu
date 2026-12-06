import {createContext,useContext} from 'react';
export const RecoveryContext=createContext(false);
export const useRecovery=()=>useContext(RecoveryContext);
