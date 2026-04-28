import React from 'react';
import { FeeManagement } from './FeeManagement.tsx';
import { UserProfile, Student, School as SchoolType, FeeTransaction } from '../../types.ts';

interface PartialFeesProps {
  profile: UserProfile;
  students: Student[];
  classes: any[];
  schoolId: string;
  school: SchoolType;
  ledger?: FeeTransaction[];
}

const PartialFees: React.FC<PartialFeesProps> = (props) => {
  return (
    <FeeManagement 
      {...props} 
      view="partial" 
      customTitle="Partial Fees Registry" 
    />
  );
};

export default PartialFees;
