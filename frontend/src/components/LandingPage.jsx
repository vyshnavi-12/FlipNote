import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Header from "./Header";

const LandingPage = () => {
  const [scrollY, setScrollY] = useState(0);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: (e.clientY / window.innerHeight) * 2 - 1,
      });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // Intersection Observer for scroll animations
  useEffect(() => {
    const observerOptions = {
      threshold: 0.1,
      rootMargin: "0px 0px -100px 0px",
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("animate-fade-in-up");
          entry.target.classList.remove("opacity-0");
        }
      });
    }, observerOptions);

    const animatedElements = document.querySelectorAll(".animate-on-scroll");
    animatedElements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen bg-white text-[#28282B] font-['Inter',sans-serif] overflow-x-hidden">
      {/* Header */}
      <Header />

      {/* Hero Section */}
      <section className="pt-32 pb-16 px-6 w-full relative overflow-hidden">
        <div
          className="w-full grid md:grid-cols-2 gap-12 items-center relative z-10"
          style={{
            transform: `translateY(${scrollY * -0.1}px)`,
          }}
        >
          <div className="space-y-6 animate-on-scroll opacity-0 max-w-xl mx-auto md:mx-0 md:ml-8 lg:ml-16">
            <h1 className="font-sans text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
              Turn PDFs into beautiful digital books
            </h1>
            <p className="text-base md:text-lg text-gray-600">
              Flipnote transforms your static documents into elegant,
              interactive reading experiences with powerful annotation tools.
            </p>
            <div className="pt-2">
              <Link
                to="/sign-up"
                className="bg-black text-white px-6 py-3 hover:bg-gray-800 transition-all duration-300 transform hover:scale-105 inline-block"
              >
                Start for free
              </Link>
            </div>
          </div>

          {/* Hero Animation */}
          <div className="relative animate-on-scroll opacity-0 flex justify-center items-center">
            {/* Main Book Stack */}
            <div className="relative">
              {/* Background Books */}
              <div
                className="absolute -top-4 -left-6 w-56 h-72 bg-gradient-to-br from-gray-50 to-gray-100 shadow-lg transform rotate-3 transition-transform duration-500"
                style={{
                  transform: `rotate(${
                    3 + mousePosition.x * 2
                  }deg) translateY(${scrollY * 0.02}px)`,
                }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer"></div>
              </div>

              <div
                className="absolute -top-2 -right-4 w-56 h-72 bg-gradient-to-br from-gray-100 to-gray-200 shadow-lg transform -rotate-2 transition-transform duration-500"
                style={{
                  transform: `rotate(${
                    -2 + mousePosition.x * -1.5
                  }deg) translateY(${scrollY * 0.03}px)`,
                }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer-delayed"></div>
              </div>

              {/* Main Book */}
              <div
                className="relative w-64 h-80 bg-white border border-gray-200 shadow-2xl transition-all duration-500 hover:shadow-3xl group"
                style={{
                  transform: `translateY(${scrollY * 0.05}px) rotateY(${
                    mousePosition.x * 5
                  }deg) rotateX(${mousePosition.y * 3}deg)`,
                  transformStyle: "preserve-3d",
                }}
              >
                {/* Book Spine */}
                <div className="absolute -left-2 top-0 w-2 h-full bg-gradient-to-b from-gray-300 to-gray-400 transform skew-y-0"></div>

                {/* Book Pages */}
                <div className="absolute inset-2 bg-gray-50">
                  {/* Animated Content Lines */}
                  <div className="space-y-3 pt-6 px-4">
                    <div className="h-2 bg-gradient-to-r from-gray-300 via-gray-200 to-transparent rounded animate-type-writer"></div>
                    <div
                      className="h-2 bg-gradient-to-r from-gray-300 via-gray-200 to-transparent rounded animate-type-writer"
                      style={{ animationDelay: "0.5s" }}
                    ></div>
                    <div
                      className="h-2 bg-gradient-to-r from-gray-300 via-gray-200 to-transparent rounded animate-type-writer"
                      style={{ animationDelay: "1s" }}
                    ></div>
                    <div
                      className="h-2 bg-gradient-to-r from-gray-300 via-gray-200 to-transparent rounded animate-type-writer w-3/4"
                      style={{ animationDelay: "1.5s" }}
                    ></div>
                  </div>

                  {/* Page Turn Animation */}
                  <div className="absolute top-0 right-0 w-16 h-20 bg-white border-l border-b border-gray-200 transform origin-bottom-right group-hover:rotate-12 transition-transform duration-700 shadow-sm">
                    <div className="absolute inset-1 bg-gray-50">
                      <div className="space-y-1 pt-2 px-1">
                        <div className="h-1 bg-gray-200 rounded"></div>
                        <div className="h-1 bg-gray-200 rounded w-3/4"></div>
                        <div className="h-1 bg-gray-200 rounded w-1/2"></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Highlight Effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-blue-200/10 to-transparent transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
              </div>

              {/* Floating Interactive Elements */}
              <div
                className="absolute -top-6 -right-8 w-12 h-12 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center shadow-lg animate-bounce-slow"
                style={{
                  transform: `translateY(${
                    Math.sin(Date.now() * 0.001) * 10
                  }px)`,
                  animationDelay: "0s",
                }}
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  className="text-blue-600"
                >
                  <path
                    d="M12 2L15.09 8.26L22 9L17 14L18.18 21L12 17.77L5.82 21L7 14L2 9L8.91 8.26L12 2Z"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    fill="currentColor"
                    opacity="0.7"
                  />
                </svg>
              </div>

              <div
                className="absolute -bottom-6 -left-8 w-10 h-10 bg-gradient-to-br from-green-100 to-green-200 rounded-full flex items-center justify-center shadow-lg animate-bounce-slow"
                style={{
                  transform: `translateY(${
                    Math.sin(Date.now() * 0.001 + 1) * 8
                  }px)`,
                  animationDelay: "1s",
                }}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  className="text-green-600"
                >
                  <path
                    d="M20 6L9 17L4 12"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              <div
                className="absolute top-1/2 -right-12 w-8 h-8 bg-gradient-to-br from-purple-100 to-purple-200 rounded-full flex items-center justify-center shadow-lg animate-bounce-slow"
                style={{
                  transform: `translateY(${
                    Math.sin(Date.now() * 0.001 + 2) * 6
                  }px)`,
                  animationDelay: "2s",
                }}
              >
                <div className="w-3 h-3 bg-purple-500 rounded-full animate-pulse"></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-16 md:py-24 px-6 w-full">
        <div className="w-full">
          <div className="grid md:grid-cols-2 gap-16 mb-20">
            <div
              className="space-y-4 animate-on-scroll opacity-0 group max-w-xl mx-auto md:mx-0 md:ml-8 lg:ml-16"
              style={{
                transform: `translateX(${scrollY * -0.05}px)`,
              }}
            >
              <h2 className="font-sans text-2xl md:text-3xl font-bold group-hover:text-gray-700 transition-colors duration-300">
                Annotate with Freedom
              </h2>
              <p className="text-base text-gray-600 group-hover:text-gray-800 transition-colors duration-300">
                Write, highlight, and mark up your documents with the precision
                of pen on paper. Our advanced tools adapt to your style, making
                note-taking feel natural and intuitive.
              </p>
              <div className="w-12 h-px bg-black transition-all duration-500 group-hover:w-24"></div>
            </div>
            <div></div>
          </div>

          <div className="grid md:grid-cols-2 gap-16 mb-20">
            <div></div>
            <div
              className="space-y-4 animate-on-scroll opacity-0 group max-w-xl mx-auto md:mx-0 md:mr-8 lg:mr-16"
              style={{
                transform: `translateX(${scrollY * 0.05}px)`,
              }}
            >
              <h2 className="font-sans text-2xl md:text-3xl font-bold group-hover:text-gray-700 transition-colors duration-300">
                Elegant Page Turning
              </h2>
              <p className="text-base text-gray-600 group-hover:text-gray-800 transition-colors duration-300">
                Experience the satisfaction of turning digital pages with our
                fluid animation system. Each flip brings the familiar comfort of
                a physical book to your digital reading.
              </p>
              <div className="w-12 h-px bg-black ml-auto transition-all duration-500 group-hover:w-24"></div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-16">
            <div
              className="space-y-4 animate-on-scroll opacity-0 group max-w-xl mx-auto md:mx-0 md:ml-8 lg:ml-16"
              style={{
                transform: `translateX(${scrollY * -0.05}px)`,
              }}
            >
              <h2 className="font-sans text-2xl md:text-3xl font-bold group-hover:text-gray-700 transition-colors duration-300">
                Seamless Cloud Sync
              </h2>
              <p className="text-base text-gray-600 group-hover:text-gray-800 transition-colors duration-300">
                Your books and notes are automatically saved and synchronized
                across all your devices. Start reading on your computer and
                continue on your tablet, with every annotation perfectly
                preserved.
              </p>
              <div className="w-12 h-px bg-black transition-all duration-500 group-hover:w-24"></div>
            </div>
            <div></div>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section
        id="how-it-works"
        className="py-16 md:py-24 px-6 bg-gray-50 w-full"
      >
        <div
          className="w-full text-center space-y-12"
          style={{
            transform: `translateY(${scrollY * -0.02}px)`,
          }}
        >
          <h2 className="font-sans text-3xl md:text-4xl font-bold animate-on-scroll opacity-0">
            How It Works
          </h2>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div
              className="relative animate-on-scroll opacity-0 group hover:scale-105 transition-transform duration-300"
              style={{ animationDelay: "0.1s" }}
            >
              <div className="w-12 h-12 flex items-center justify-center border border-black text-black text-xl font-normal mx-auto mb-4 group-hover:bg-black group-hover:text-white transition-colors duration-300">
                1
              </div>
              <h3 className="text-lg font-medium mb-2">Upload Your PDF</h3>
              <p className="text-gray-600 text-sm">
                Import any PDF document with a simple drag and drop interface.
              </p>
            </div>

            <div
              className="relative animate-on-scroll opacity-0 group hover:scale-105 transition-transform duration-300"
              style={{ animationDelay: "0.3s" }}
            >
              <div className="w-12 h-12 flex items-center justify-center border border-black text-black text-xl font-normal mx-auto mb-4 group-hover:bg-black group-hover:text-white transition-colors duration-300">
                2
              </div>
              <h3 className="text-lg font-medium mb-2">
                Transform to Flipbook
              </h3>
              <p className="text-gray-600 text-sm">
                Our system automatically converts your PDF into an interactive
                flipbook.
              </p>
            </div>

            <div
              className="relative animate-on-scroll opacity-0 group hover:scale-105 transition-transform duration-300"
              style={{ animationDelay: "0.5s" }}
            >
              <div className="w-12 h-12 flex items-center justify-center border border-black text-black text-xl font-normal mx-auto mb-4 group-hover:bg-black group-hover:text-white transition-colors duration-300">
                3
              </div>
              <h3 className="text-lg font-medium mb-2">Read & Annotate</h3>
              <p className="text-gray-600 text-sm">
                Enjoy your document with our elegant reading interface and
                powerful annotation tools.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonial */}
      <section className="py-16 md:py-24 px-6 border-t border-gray-100 w-full">
        <div
          className="max-w-4xl mx-auto text-center space-y-8 animate-on-scroll opacity-0"
          style={{
            transform: `scale(${1 + scrollY * 0.0001})`,
          }}
        >
          <blockquote className="font-sans text-xl md:text-2xl hover:text-gray-700 transition-colors duration-300">
            "Flipnote has transformed how I interact with research papers. The
            elegant interface makes reading a pleasure again."
          </blockquote>

          <div className="hover:scale-105 transition-transform duration-300">
            <p className="font-medium">Sarah Johnson</p>
            <p className="text-gray-500 text-sm">
              Professor of Literature, Cambridge University
            </p>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-16 md:py-24 px-6 bg-gray-50 w-full">
        <div
          className="max-w-4xl mx-auto text-center space-y-8 animate-on-scroll opacity-0"
          style={{
            transform: `translateY(${scrollY * -0.03}px)`,
          }}
        >
          <h2 className="font-sans text-3xl md:text-4xl font-bold">
            Ready to transform your reading experience?
          </h2>
          <p className="text-base text-gray-600 max-w-lg mx-auto">
            Join thousands of readers who have already discovered the elegant
            simplicity of Flipnote.
          </p>
          <div>
            <button className="bg-black text-white px-8 py-3 hover:bg-gray-800 transition-all duration-300 transform hover:scale-105 hover:shadow-lg">
              Start your free trial
            </button>
          </div>
          <p className="text-sm text-gray-500">
            No credit card required. 14-day free trial.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-gray-100 w-full">
        <div className="w-full">
          <div className="grid md:grid-cols-4 gap-8 max-w-6xl mx-auto">
            <div>
              <div className="font-sans text-lg font-medium mb-4">Flipnote</div>
              <p className="text-gray-500 text-sm max-w-xs">
                Transforming how the world reads and annotates digital
                documents.
              </p>
            </div>

            <div>
              <h3 className="font-medium text-sm mb-3">Product</h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <a
                    href="#"
                    className="text-gray-500 hover:text-gray-900 transition-colors duration-200"
                  >
                    Features
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-gray-500 hover:text-gray-900 transition-colors duration-200"
                  >
                    Testimonials
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-gray-500 hover:text-gray-900 transition-colors duration-200"
                  >
                    FAQ
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-sm mb-3">Company</h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <a
                    href="#"
                    className="text-gray-500 hover:text-gray-900 transition-colors duration-200"
                  >
                    About
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-gray-500 hover:text-gray-900 transition-colors duration-200"
                  >
                    Blog
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-gray-500 hover:text-gray-900 transition-colors duration-200"
                  >
                    Careers
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-gray-500 hover:text-gray-900 transition-colors duration-200"
                  >
                    Contact
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-sm mb-3">Legal</h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <a
                    href="#"
                    className="text-gray-500 hover:text-gray-900 transition-colors duration-200"
                  >
                    Privacy
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-gray-500 hover:text-gray-900 transition-colors duration-200"
                  >
                    Terms
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-gray-500 hover:text-gray-900 transition-colors duration-200"
                  >
                    Cookies
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-gray-500 hover:text-gray-900 transition-colors duration-200"
                  >
                    Licenses
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-gray-100 text-gray-500 text-sm w-full">
            <div className="flex flex-col md:flex-row justify-between items-center max-w-6xl mx-auto">
              <p>© 2025 Flipnote. All rights reserved.</p>
              <div className="flex space-x-4 mt-3 md:mt-0">
                <a
                  href="#"
                  className="hover:text-gray-900 transition-colors duration-200 hover:scale-110 transform"
                >
                  <svg
                    width="18"
                    height="18"
                    fill="currentColor"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path d="M6.29 18.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0020 3.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.073 4.073 0 01.8 7.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 010 16.407a11.616 11.616 0 006.29 1.84"></path>
                  </svg>
                </a>
                <a
                  href="#"
                  className="hover:text-gray-900 transition-colors duration-200 hover:scale-110 transform"
                >
                  <svg
                    width="18"
                    height="18"
                    fill="currentColor"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 0C4.477 0 0 4.484 0 10.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0110 4.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.203 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0020 10.017C20 4.484 15.522 0 10 0z"
                      clipRule="evenodd"
                    ></path>
                  </svg>
                </a>
                <a
                  href="#"
                  className="hover:text-gray-900 transition-colors duration-200 hover:scale-110 transform"
                >
                  <svg
                    width="18"
                    height="18"
                    fill="currentColor"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 0C7.283 0 6.944.012 5.877.06 2.246.227.227 2.242.061 5.877.01 6.944 0 7.283 0 10s.012 3.057.06 4.123c.167 3.632 2.182 5.65 5.817 5.817 1.067.048 1.407.06 4.123.06s3.057-.012 4.123-.06c3.629-.167 5.652-2.182 5.816-5.817.05-1.066.061-1.407.061-4.123s-.012-3.056-.06-4.122C19.777 2.249 17.76.228 14.124.06 13.057.01 12.716 0 10 0zm0 1.802c2.67 0 2.987.01 4.042.059 2.71.123 3.975 1.409 4.099 4.099.048 1.054.057 1.37.057 4.04 0 2.672-.01 2.988-.057 4.042-.124 2.687-1.387 3.975-4.1 4.099-1.054.048-1.37.058-4.041.058-2.67 0-2.987-.01-4.04-.058-2.717-.124-3.976-1.416-4.1-4.1-.048-1.054-.058-1.37-.058-4.041 0-2.67.01-2.986.058-4.04.124-2.69 1.387-3.977 4.1-4.1 1.054-.048 1.37-.058 4.04-.058zm0 3.064a5.135 5.135 0 100 10.27 5.135 5.135 0 000-10.27zm0 8.468a3.333 3.333 0 110-6.666 3.333 3.333 0 010 6.666zm5.338-9.87a1.2 1.2 0 100 2.4 1.2 1.2 0 000-2.4z"
                      clipRule="evenodd"
                    ></path>
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </div>
      </footer>

      <style jsx>{`
        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(40px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes bounce-slow {
          0%,
          100% {
            transform: translateY(-25%);
            animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
          }
          50% {
            transform: translateY(0);
            animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
          }
        }

        @keyframes shimmer {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(100%);
          }
        }

        @keyframes shimmer-delayed {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(100%);
          }
        }

        @keyframes type-writer {
          0% {
            width: 0;
          }
          100% {
            width: 100%;
          }
        }

        .animate-fade-in-up {
          animation: fade-in-up 0.8s ease-out forwards;
        }
        .animate-bounce-slow {
          animation: bounce-slow 3s ease-in-out infinite;
        }
        .animate-shimmer {
          animation: shimmer 2s ease-in-out infinite;
        }
        .animate-shimmer-delayed {
          animation: shimmer-delayed 2s ease-in-out infinite;
          animation-delay: 1s;
        }
        .animate-type-writer {
          animation: type-writer 2s ease-out forwards;
          width: 0;
        }
        .animate-on-scroll {
          transition: all 0.8s ease-out;
        }
        .shadow-3xl {
          box-shadow: 0 35px 60px -12px rgba(0, 0, 0, 0.25);
        }
      `}</style>
    </div>
  );
};

export default LandingPage;
