import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="min-h-screen bg-[#F4F5FB] text-[#0D0A6E] flex items-center justify-center p-6"
        >
          <div className="max-w-sm w-full bg-white rounded-3xl p-6 text-center shadow-lg border border-slate-100">
            <h1 className="text-lg font-extrabold mb-2">حدث خطأ غير متوقع</h1>
            <p className="text-xs text-slate-600 mb-5">
              نعتذر! يرجى إعادة تحميل الصفحة للمتابعة من حيث توقفت.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full min-h-[46px] rounded-2xl bg-[#28ACE4] text-white text-sm font-bold shadow-[0_4px_0_#1587BC]"
            >
              إعادة التحميل
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
