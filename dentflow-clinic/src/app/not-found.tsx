import Link from "next/link";
import { FileQuestion, ArrowLeft } from "lucide-react";
import { Card, CardContent } from "@/components/ui/Card";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-lg items-center justify-center py-16">
      <Card className="w-full">
        <CardContent className="flex flex-col items-center py-10 text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-teal-50 text-teal-700">
            <FileQuestion className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-semibold text-slate-900">
            Page not found
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            The requested DentFlow Clinic route does not exist in this demo
            environment.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-teal-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Return to Dashboard
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
