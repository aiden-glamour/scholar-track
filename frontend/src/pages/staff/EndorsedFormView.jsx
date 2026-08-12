import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import EndorsedFormEditor from '../../components/forms/EndorsedFormEditor';

const StaffEndorsedFormView = () => {
  const { id } = useParams();
  return (
    <div>
      <EndorsedFormEditor formId={id} />
    </div>
  );
};

export default StaffEndorsedFormView;
