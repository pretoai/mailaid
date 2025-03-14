import GmailCognitiveAssistant from "../popup"

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 p-8 flex flex-col items-center">
      <h1 className="text-3xl font-bold mb-8 text-center">Gmail Cognitive Assistant</h1>
      <p className="text-gray-600 dark:text-gray-400 max-w-2xl text-center mb-8">
        A Chrome extension designed to transform how users interact with large Gmail inboxes (100K+ emails). Provides
        semantic search, relationship mapping, context preservation, and knowledge extraction capabilities.
      </p>

      <div className="flex flex-col md:flex-row gap-8 items-center justify-center flex-wrap">
        <div className="flex flex-col items-center">
          <h2 className="text-xl font-semibold mb-4">Main Popup</h2>
          <GmailCognitiveAssistant />
        </div>
      </div>
    </div>
  )
}

