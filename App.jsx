import { useEffect, useState } from 'react';

const emptyForm = {
  inspectorName: '',
  propertyAddress: '',
  propertyState: '',
  note: '',
  photos: []
};

function App() {
  const [page, setPage] = useState('save');
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState('');
  const [projects, setProjects] = useState([]);
  const [previewUrls, setPreviewUrls] = useState([]);

  useEffect(() => {
    if (page === 'inspect') {
      loadProjects();
    }
  }, [page]);

  const loadProjects = async () => {
    try {
      const res = await fetch('/api/projects');
      const data = await res.json();
      setProjects(data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleInput = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleFiles = (event) => {
    const files = Array.from(event.target.files || []);
    setForm((prev) => ({ ...prev, photos: files }));
    setPreviewUrls(files.map((file) => URL.createObjectURL(file)));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.inspectorName || !form.propertyAddress || !form.propertyState) {
      setMessage('Fill in inspector name, address, and state.');
      return;
    }

    const photos = await Promise.all(
      form.photos.map((file) =>
        new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve({ name: file.name, dataUrl: reader.result });
          reader.readAsDataURL(file);
        })
      )
    );

    const payload = {
      inspectorName: form.inspectorName,
      propertyAddress: form.propertyAddress,
      propertyState: form.propertyState,
      note: form.note,
      photos
    };

    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setMessage('Project saved successfully.');
        setForm(emptyForm);
        setPreviewUrls([]);
      } else {
        setMessage('Unable to save the project.');
      }
    } catch (error) {
      console.error(error);
      setMessage('Error saving project.');
    }
  };

  return (
    <div className="app">
      <div className="container">
        <div className="hero-card">
          <h1>Property Inspection</h1>
          <p>Simple MERN app for saving and inspecting property reports.</p>
          <div className="nav">
            <button onClick={() => setPage('save')} className={page === 'save' ? 'active' : ''}>
              Save Project
            </button>
            <button onClick={() => setPage('inspect')} className={page === 'inspect' ? 'active' : ''}>
              Inspect Projects
            </button>
          </div>
        </div>

        {page === 'save' ? (
          <div className="card">
            <h2>New Inspection</h2>
            <form onSubmit={handleSubmit} className="form-grid">
              <label>
                Inspector Name
                <input value={form.inspectorName} onChange={(e) => handleInput('inspectorName', e.target.value)} placeholder="Inspector name" />
              </label>
              <label>
                Property Address
                <input value={form.propertyAddress} onChange={(e) => handleInput('propertyAddress', e.target.value)} placeholder="123 Main St" />
              </label>
              <label>
                Property State
                <input value={form.propertyState} onChange={(e) => handleInput('propertyState', e.target.value)} placeholder="State" />
              </label>
              <label className="full-width">
                Note
                <textarea value={form.note} onChange={(e) => handleInput('note', e.target.value)} placeholder="Add a short note" rows="4" />
              </label>
              <label className="full-width">
                Photos
                <input type="file" multiple accept="image/*" onChange={handleFiles} />
              </label>

              {previewUrls.length > 0 && (
                <div className="photo-grid">
                  {previewUrls.map((url, index) => (
                    <img key={index} src={url} alt={`Preview ${index + 1}`} />
                  ))}
                </div>
              )}

              <button type="submit" className="submit-button">
                Save Project
              </button>
            </form>
            {message && <p className="message">{message}</p>}
          </div>
        ) : (
          <div className="card">
            <h2>Inspection Records</h2>
            {projects.length === 0 ? (
              <p>No saved inspections yet. Add one from the Save Project page.</p>
            ) : (
              projects.map((project) => (
                <div key={project._id} className="project-card">
                  <div className="project-header">
                    <strong>{project.inspectorName}</strong>
                    <span>{new Date(project.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p><strong>Address:</strong> {project.propertyAddress}</p>
                  <p><strong>State:</strong> {project.propertyState}</p>
                  <p><strong>Note:</strong> {project.note || 'No note added.'}</p>
                  {project.photos && project.photos.length > 0 && (
                    <div className="photo-grid">
                      {project.photos.map((photo, index) => (
                        <img key={index} src={photo.dataUrl} alt={photo.name} />
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
