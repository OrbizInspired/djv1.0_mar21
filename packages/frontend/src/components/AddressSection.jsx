import React from 'react';
import TextField from './ui/TextField';

const AddressSection = ({ formData, setFormData }) => {
  // Helper to update specific fields within the parent's state
  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="grid grid-cols-2 gap-x-8 gap-y-12 pt-8 border-t border-gray-50">
      <TextField 
        label="UNIT / SHOP NO." 
        placeholder="102" 
        value={formData.unit_no} 
        onChange={e => handleChange('unit_no', e.target.value)} 
      />
      <TextField 
        label="STREET / ROAD" 
        placeholder="MG Road" 
        value={formData.road_name} 
        onChange={e => handleChange('road_name', e.target.value)} 
      />
      
      <div className="col-span-2">
        <TextField 
          label="LANDMARK" 
          placeholder="Opposite Metro Pillar" 
          value={formData.landmark} 
          onChange={e => handleChange('landmark', e.target.value)} 
        />
      </div>

      <TextField 
        label="AREA / LOCALITY" 
        placeholder="Pimple Nilakh"
        value={formData.area} 
        onChange={e => handleChange('area', e.target.value)} 
      />
      <TextField 
        label="PINCODE" 
        placeholder="411027"
        value={formData.pincode} 
        onChange={e => handleChange('pincode', e.target.value)} 
      />
      <TextField 
        label="CITY" 
        placeholder="Pune"
        value={formData.city_name} 
        onChange={e => handleChange('city_name', e.target.value)} 
      />
      <TextField 
        label="STATE" 
        placeholder="Maharashtra"
        value={formData.state_name} 
        onChange={e => handleChange('state_name', e.target.value)} 
      />
    </div>
  );
};

export default AddressSection;