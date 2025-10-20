import React, { useState } from 'react';
import { X } from 'lucide-react';

const SCHEMA_OPTIONS = [
  { label: 'First Name', value: 'first_name' },
  { label: 'Last Name', value: 'last_name' },
  { label: 'Gender', value: 'gender' },
  { label: 'Age', value: 'age' },
  { label: 'Account Name', value: 'account_name' },
  { label: 'City', value: 'city' },
  { label: 'State', value: 'state' }
];

export default function SegmentBuilder() {
  const [showPopup, setShowPopup] = useState(false);
  const [segmentName, setSegmentName] = useState('');
  const [selectedSchemas, setSelectedSchemas] = useState([]);
  const [currentSchema, setCurrentSchema] = useState('');

  const getAvailableOptions = () => {
    const selectedValues = selectedSchemas.map(s => s.value);
    return SCHEMA_OPTIONS.filter(opt => !selectedValues.includes(opt.value));
  };

  const handleAddSchema = () => {
    if (!currentSchema) return;
    
    const schemaOption = SCHEMA_OPTIONS.find(opt => opt.value === currentSchema);
    if (schemaOption) {
      setSelectedSchemas([...selectedSchemas, schemaOption]);
      setCurrentSchema('');
    }
  };

  const handleRemoveSchema = (index) => {
    setSelectedSchemas(selectedSchemas.filter((_, i) => i !== index));
  };

  const handleSchemaChange = (index, newValue) => {
    const newSchemas = [...selectedSchemas];
    const schemaOption = SCHEMA_OPTIONS.find(opt => opt.value === newValue);
    if (schemaOption) {
      newSchemas[index] = schemaOption;
      setSelectedSchemas(newSchemas);
    }
  };

  const handleSaveSegment = async () => {
    if (!segmentName.trim()) {
      alert('Please enter a segment name');
      return;
    }

    if (selectedSchemas.length === 0) {
      alert('Please add at least one schema');
      return;
    }

    const payload = {
      segment_name: segmentName,
      schema: selectedSchemas.map(schema => ({
        [schema.value]: schema.label
      }))
    };

    try {
      const webhookUrl = 'https://webhook.site/6ae948fa-3c73-493b-93a9-30371901be5a';
      
      const response = await fetch(webhookUrl, {
        method: 'POST',
        mode: 'no-cors', 
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });

      console.log('Data sent:', payload);
      alert('Segment saved successfully!');
      
      // Reset form
      setSegmentName('');
      setSelectedSchemas([]);
      setShowPopup(false);
    } catch (error) {
      console.error('Error sending data:', error);
      alert('Error saving segment. Check console for details.');
    }
  };

  const handleCancel = () => {
    setSegmentName('');
    setSelectedSchemas([]);
    setCurrentSchema('');
    setShowPopup(false);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h1 className="text-2xl font-bold text-gray-800 mb-6">View Audience</h1>
          
          <button
            onClick={() => setShowPopup(true)}
            className="px-6 py-2 bg-teal-600 text-white rounded hover:bg-teal-700 transition-colors"
          >
            Save segment
          </button>
        </div>
      </div>

      {showPopup && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="bg-teal-500 text-white p-4 flex items-center">
              <button onClick={handleCancel} className="mr-3">
                <span className="text-xl">&lt;</span>
              </button>
              <h2 className="text-lg font-semibold">Saving Segment</h2>
            </div>

            <div className="p-6">
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Enter the Name of the Segment
                </label>
                <input
                  type="text"
                  value={segmentName}
                  onChange={(e) => setSegmentName(e.target.value)}
                  placeholder="Name of the segment"
                  className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div className="mb-4">
                <p className="text-sm text-gray-600 mb-4">
                  To save your segment, you need to add the schemas to build the query
                </p>

                <div className="flex items-center gap-4 mb-4 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 bg-green-500 rounded-full"></span>
                    <span>User Traits</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 bg-red-500 rounded-full"></span>
                    <span>Group Traits</span>
                  </div>
                </div>

                {selectedSchemas.length > 0 && (
                  <div className="border-2 border-blue-500 rounded-lg p-4 mb-4 bg-blue-50">
                    {selectedSchemas.map((schema, index) => {
                      const availableForThis = SCHEMA_OPTIONS.filter(
                        opt => opt.value === schema.value || 
                        !selectedSchemas.map(s => s.value).includes(opt.value)
                      );
                      
                      return (
                        <div key={index} className="flex items-center gap-2 mb-3 last:mb-0">
                          <span className="w-3 h-3 bg-green-500 rounded-full flex-shrink-0"></span>
                          <select
                            value={schema.value}
                            onChange={(e) => handleSchemaChange(index, e.target.value)}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-teal-500"
                          >
                            {availableForThis.map(opt => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                          <button
                            onClick={() => handleRemoveSchema(index)}
                            className="p-1 text-gray-500 hover:text-red-500"
                          >
                            <X size={20} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="flex items-center gap-2 mb-4">
                  <span className="w-3 h-3 bg-gray-300 rounded-full flex-shrink-0"></span>
                  <select
                    value={currentSchema}
                    onChange={(e) => setCurrentSchema(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="">Add schema to segment</option>
                    {getAvailableOptions().map(opt => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  onClick={handleAddSchema}
                  disabled={!currentSchema}
                  className="text-teal-600 hover:text-teal-700 text-sm font-medium disabled:text-gray-400 disabled:cursor-not-allowed"
                >
                  + Add new schema
                </button>
              </div>

              <div className="flex gap-3 mt-8">
                <button
                  onClick={handleSaveSegment}
                  className="px-6 py-2 bg-teal-600 text-white rounded hover:bg-teal-700 transition-colors"
                >
                  Save the Segment
                </button>
                <button
                  onClick={handleCancel}
                  className="px-6 py-2 text-red-500 hover:text-red-600 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}