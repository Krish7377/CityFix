export default function Stats() {
  return (
    <section className="bg-white py-16 border-t border-gray-100">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
          <div>
            <h3 className="text-4xl font-bold text-primary-600 mb-2">1,200+</h3>
            <p className="text-gray-600 font-medium">Complaints Tracked</p>
          </div>
          <div>
            <h3 className="text-4xl font-bold text-primary-600 mb-2">900+</h3>
            <p className="text-gray-600 font-medium">Issues Resolved</p>
          </div>
          <div>
            <h3 className="text-4xl font-bold text-primary-600 mb-2">
              15,000+
            </h3>
            <p className="text-gray-600 font-medium">Reward Points Issued</p>
          </div>
        </div>
      </div>
    </section>
  );
}
