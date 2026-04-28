import React, { useMemo } from 'react';
import { FeeManagement } from './FeeManagement.tsx';
import { UserProfile, Student, School as SchoolType, FeeTransaction } from '../../types.ts';

interface PaidFeesProps {
  profile: UserProfile;
  students: Student[];
  classes: any[];
  schoolId: string;
  school: SchoolType;
  ledger?: FeeTransaction[];
}

const PaidFees: React.FC<PaidFeesProps> = (props) => {
  return (
    <FeeManagement 
      {...props} 
      students={props.students}
      view="overview" 
      customTitle="Paid Fees" 
    />
  );
};

export default PaidFees;
