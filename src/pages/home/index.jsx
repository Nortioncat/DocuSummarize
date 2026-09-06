import './index.css'   
import ProgressBar from './components/progress-bar'


function Home() {
  return (
    <div className="page">
      <div className="card">
    <ProgressBar>  </ProgressBar>
        {/* Header */}
        <div className="header">
          <div className="header-title">
            Upload & Length Selection
          </div>

          <button className="header-button">
            DocuSummarize
          </button>
        </div>

        {/* Main content */}
        <div className="content">

          <h2 className="title">
            Upload a readable PDF
          </h2>

          {/* Large input/content box */}
          <div className="large-box">
            <div className="pdf-title">
             Drag & Drop PDF here
            </div>

            <div className="pdf-subtitle">
              or click "choose PDF"
            </div>
          </div>
         

          {/* Choose button */}
          <button className="choose-button">
            Choose PDF
          </button>

          {/* Summary */}
          <div className="summary-row">
            <div className="summary-title">
              Summary Length
            </div>

            <div className="summary-box">Short</div>
            <div className="summary-box">Medium</div>
            <div className="summary-box">Long</div>
            <div className="summary-box">Custom</div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default Home;
