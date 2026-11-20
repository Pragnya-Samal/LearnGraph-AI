import os
import sqlite3
from datetime import datetime, timedelta
from pathlib import Path
from typing import List, Dict, Any, Optional

DB_PATH = Path(__file__).resolve().parent / "personalized_learning.db"
SCHEMA_PATH = Path(__file__).resolve().parent / "schema.sql"


def get_connection():
    """Get a thread-safe connection to SQLite database with foreign keys and WAL mode enabled."""
    conn = sqlite3.connect(str(DB_PATH), timeout=30.0)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    conn.execute("PRAGMA journal_mode = WAL;")
    return conn


def init_db():
    """Create all tables and indexes defined in schema.sql and apply migrations."""
    with open(SCHEMA_PATH, "r", encoding="utf-8") as f:
        schema_sql = f.read()

    with get_connection() as conn:
        conn.executescript(schema_sql)
        cursor = conn.cursor()

        # Migrate student table columns if missing
        cursor.execute("PRAGMA table_info(student);")
        existing_cols = {col["name"] for col in cursor.fetchall()}

        if "roll_number" not in existing_cols:
            cursor.execute("ALTER TABLE student ADD COLUMN roll_number TEXT;")
        if "branch" not in existing_cols:
            cursor.execute("ALTER TABLE student ADD COLUMN branch TEXT;")
        if "role" not in existing_cols:
            cursor.execute("ALTER TABLE student ADD COLUMN role TEXT DEFAULT 'student';")

        # Ensure Pragnya Samal is provisioned as System Administrator (no student roll number)
        cursor.execute("SELECT student_id FROM student WHERE LOWER(email) = 'admin@personalizedlearning.edu'")
        admin_row = cursor.fetchone()
        if admin_row:
            cursor.execute("""
                UPDATE student 
                SET role = 'admin', name = 'Pragnya Samal', roll_number = NULL, branch = 'Computer Science'
                WHERE LOWER(email) = 'admin@personalizedlearning.edu'
            """)
        else:
            cursor.execute("""
                INSERT INTO student (name, email, role, roll_number, branch)
                VALUES ('Pragnya Samal', 'admin@personalizedlearning.edu', 'admin', NULL, 'Computer Science')
            """)

        conn.commit()

    seed_initial_data()


def seed_initial_data():
    """
    Seed 10 hierarchical topics for each subject (Easy to Hard).
    Study materials are strictly YouTube links and reference websites only (no PDFs, no raw video files).
    """
    subjects_data = [
        {
            "name": "OOPS",
            "code": "CS-OOP-201",
            "description": "Object-Oriented Programming Principles and Architecture in C++, Java, and Python",
            "topics": [
                {
                    "name": "Classes and Objects",
                    "description": "Class blueprints, object instantiation, state, behavior, memory allocation, and instance attributes",
                    "difficulty": "Beginner",
                    "display_order": 1,
                    "materials": [
                        {
                            "title": "Classes and Objects in OOP - Visual Guide",
                            "type": "youtube",
                            "url": "https://www.youtube.com/watch?v=pTB0EiLXUC8",
                            "description": "Visual explanation of classes as blueprints and creating object instances in memory"
                        },
                        {
                            "title": "GeeksforGeeks - Classes and Objects in Java & C++",
                            "type": "website",
                            "url": "https://www.geeksforgeeks.org/classes-objects-java/",
                            "description": "Comprehensive tutorial on defining classes, declaring objects, and accessing instance members"
                        }
                    ]
                },
                {
                    "name": "Constructors and Destructors",
                    "description": "Default, parameterized, copy constructors, destructor cleanup, and object lifecycle management",
                    "difficulty": "Beginner",
                    "display_order": 2,
                    "materials": [
                        {
                            "title": "Constructors and Destructors in 5 Minutes",
                            "type": "youtube",
                            "url": "https://www.youtube.com/watch?v=1n_Z_fV5Z58",
                            "description": "Clear animated breakdown of constructor overloading, default arguments, and destructor invocation"
                        },
                        {
                            "title": "W3Schools - C++ / Java Constructors Tutorial",
                            "type": "website",
                            "url": "https://www.w3schools.com/java/java_constructors.asp",
                            "description": "Interactive web reference with syntax and examples for parameterized constructors"
                        }
                    ]
                },
                {
                    "name": "Encapsulation and Data Hiding",
                    "description": "Information hiding, access modifiers (private, protected, public), and getter/setter methods",
                    "difficulty": "Beginner",
                    "display_order": 3,
                    "materials": [
                        {
                            "title": "Encapsulation in 100 Seconds",
                            "type": "youtube",
                            "url": "https://www.youtube.com/watch?v=0k5kP0e7Kps",
                            "description": "Fast-paced visual tutorial on data protection and restricting direct field access"
                        },
                        {
                            "title": "Baeldung - Encapsulation in OOP",
                            "type": "website",
                            "url": "https://www.baeldung.com/java-encapsulation",
                            "description": "In-depth guide on immutability, protective copying, and encapsulation contracts"
                        }
                    ]
                },
                {
                    "name": "Inheritance Basics",
                    "description": "Base classes, derived classes, single inheritance, reusability, and the IS-A relationship",
                    "difficulty": "Beginner",
                    "display_order": 4,
                    "materials": [
                        {
                            "title": "Inheritance in OOP Explained Simply",
                            "type": "youtube",
                            "url": "https://www.youtube.com/watch?v=RMBn_O6eUoA",
                            "description": "Parent and child classes, code reuse, and hierarchical relationships visualized"
                        },
                        {
                            "title": "Oracle Official Java Tutorials: Inheritance",
                            "type": "website",
                            "url": "https://docs.oracle.com/javase/tutorial/java/IandI/subclasses.html",
                            "description": "Official documentation covering subclasses, superclass methods, and casting"
                        }
                    ]
                },
                {
                    "name": "Multilevel and Multiple Inheritance",
                    "description": "Inheritance chains, diamond problem, virtual base classes, interfaces as mixins",
                    "difficulty": "Intermediate",
                    "display_order": 5,
                    "materials": [
                        {
                            "title": "The Diamond Problem & Multiple Inheritance",
                            "type": "youtube",
                            "url": "https://www.youtube.com/watch?v=vV95u0vXWxE",
                            "description": "Detailed video resolving ambiguities in multiple inheritance using virtual base classes"
                        },
                        {
                            "title": "GeeksforGeeks - Multiple Inheritance in C++ and Java",
                            "type": "website",
                            "url": "https://www.geeksforgeeks.org/multiple-inheritance-in-c/",
                            "description": "Reference tutorial detailing why Java uses interfaces and C++ uses virtual inheritance"
                        }
                    ]
                },
                {
                    "name": "Method Overloading",
                    "description": "Compile-time polymorphism, function signatures, operator overloading, and static binding",
                    "difficulty": "Intermediate",
                    "display_order": 6,
                    "materials": [
                        {
                            "title": "Method Overloading Explained",
                            "type": "youtube",
                            "url": "https://www.youtube.com/watch?v=8y1_N7E06B8",
                            "description": "Explaining static polymorphism, method signature rules, and compile-time resolution"
                        },
                        {
                            "title": "W3Schools - Method Overloading Guide",
                            "type": "website",
                            "url": "https://www.w3schools.com/java/java_methods_overloading.asp",
                            "description": "Hands-on guide to changing parameter count and types with overloading"
                        }
                    ]
                },
                {
                    "name": "Method Overriding and Dynamic Dispatch",
                    "description": "Runtime dynamic polymorphism, virtual functions, vtables, override keyword, late binding",
                    "difficulty": "Intermediate",
                    "display_order": 7,
                    "materials": [
                        {
                            "title": "Polymorphism & Dynamic Method Dispatch",
                            "type": "youtube",
                            "url": "https://www.youtube.com/watch?v=4bmS1lbfvyo",
                            "description": "YouTube video tutorial walking through runtime dispatch and vtables"
                        },
                        {
                            "title": "MDN Web Docs - Polymorphism & Overriding",
                            "type": "website",
                            "url": "https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Objects/Inheritance",
                            "description": "Modern developer guide to polymorphic object hierarchies and method overriding"
                        }
                    ]
                },
                {
                    "name": "Abstraction and Interfaces",
                    "description": "Pure virtual functions, abstract classes, interface contracts, and loose architectural coupling",
                    "difficulty": "Intermediate",
                    "display_order": 8,
                    "materials": [
                        {
                            "title": "Abstraction in OOP - Full Video Walkthrough",
                            "type": "youtube",
                            "url": "https://www.youtube.com/watch?v=Ui7AX364PJE",
                            "description": "YouTube tutorial exploring how abstraction decouples high-level policy from low-level details"
                        },
                        {
                            "title": "Baeldung - Abstract Classes vs Interfaces",
                            "type": "website",
                            "url": "https://www.baeldung.com/java-interface-vs-abstract-class",
                            "description": "In-depth web comparison of abstraction contracts, abstract classes, and interface defaults"
                        }
                    ]
                },
                {
                    "name": "Composition and Aggregation",
                    "description": "HAS-A relationships, composition over inheritance, loose coupling, and object lifecycles",
                    "difficulty": "Advanced",
                    "display_order": 9,
                    "materials": [
                        {
                            "title": "Composition over Inheritance Explained",
                            "type": "youtube",
                            "url": "https://www.youtube.com/watch?v=wfMtDGfHWpA",
                            "description": "Explaining why composition provides greater flexibility and avoids deep inheritance trees"
                        },
                        {
                            "title": "GeeksforGeeks - Association, Composition and Aggregation",
                            "type": "website",
                            "url": "https://www.geeksforgeeks.org/association-composition-aggregation-java/",
                            "description": "Clear conceptual diagrams differentiating weak aggregation from strong composition"
                        }
                    ]
                },
                {
                    "name": "SOLID Principles and Design Patterns",
                    "description": "Single Responsibility, Open-Closed, Liskov Substitution, Interface Segregation, Dependency Inversion",
                    "difficulty": "Advanced",
                    "display_order": 10,
                    "materials": [
                        {
                            "title": "SOLID Principles in 8 Minutes",
                            "type": "youtube",
                            "url": "https://www.youtube.com/watch?v=kF7rQmSRlq0",
                            "description": "Crisp animated overview of all five SOLID object-oriented architectural principles"
                        },
                        {
                            "title": "Refactoring Guru - Design Patterns & SOLID",
                            "type": "website",
                            "url": "https://refactoring.guru/design-patterns",
                            "description": "World-class visual guide to creational, structural, and behavioral OOP patterns"
                        }
                    ]
                }
            ]
        },
        {
            "name": "Data Structures",
            "code": "CS-DSA-102",
            "description": "Fundamental data structures, time and space complexity, and memory layouts",
            "topics": [
                {
                    "name": "Arrays and Memory Layouts",
                    "description": "Contiguous memory allocations, index arithmetic, multidimensional layouts, and dynamic arrays",
                    "difficulty": "Beginner",
                    "display_order": 1,
                    "materials": [
                        {
                            "title": "Arrays Data Structure in 10 Minutes",
                            "type": "youtube",
                            "url": "https://www.youtube.com/watch?v=pmN9ExDf3yA",
                            "description": "YouTube animated tutorial on memory indexing, O(1) random access, and cache locality"
                        },
                        {
                            "title": "GeeksforGeeks - Array Data Structure Complete Roadmap",
                            "type": "website",
                            "url": "https://www.geeksforgeeks.org/array-data-structure-guide/",
                            "description": "Curated reference website covering two pointers, sliding window, and prefix sums"
                        }
                    ]
                },
                {
                    "name": "Strings and String Manipulation",
                    "description": "Character encoding, string immutability, two-pointer patterns, string matching, and sliding windows",
                    "difficulty": "Beginner",
                    "display_order": 2,
                    "materials": [
                        {
                            "title": "String Algorithms & Techniques Crash Course",
                            "type": "youtube",
                            "url": "https://www.youtube.com/watch?v=0k5kP0e7Kps",
                            "description": "Video guide on common string algorithms, palindrome checks, and memory representations"
                        },
                        {
                            "title": "W3Schools - String Data Structures",
                            "type": "website",
                            "url": "https://www.w3schools.com/dsa/dsa_algo_strings.php",
                            "description": "Interactive guide to string traversal, anagram verification, and string builder patterns"
                        }
                    ]
                },
                {
                    "name": "Singly Linked Lists",
                    "description": "Node pointers, singly linked lists, insertion, deletion, reversal, and cycle detection",
                    "difficulty": "Beginner",
                    "display_order": 3,
                    "materials": [
                        {
                            "title": "Linked Lists Crash Course",
                            "type": "youtube",
                            "url": "https://www.youtube.com/watch?v=njTh_OwMljA",
                            "description": "YouTube step-by-step coding and diagramming of singly and doubly linked nodes"
                        },
                        {
                            "title": "Visualgo.net - Interactive Linked List Visualization",
                            "type": "website",
                            "url": "https://visualgo.net/en/list",
                            "description": "Interactive website visualization of node insertions, deletions, and traversals"
                        }
                    ]
                },
                {
                    "name": "Doubly and Circular Linked Lists",
                    "description": "Two-way pointer traversal, circular linked lists, sentinel nodes, and constant-time deque operations",
                    "difficulty": "Intermediate",
                    "display_order": 4,
                    "materials": [
                        {
                            "title": "Doubly Linked List in 7 Minutes",
                            "type": "youtube",
                            "url": "https://www.youtube.com/watch?v=JdQeNxWCguQ",
                            "description": "Clear visual walk-through of forward/backward pointers and node manipulations"
                        },
                        {
                            "title": "GeeksforGeeks - Doubly Linked List Guide",
                            "type": "website",
                            "url": "https://www.geeksforgeeks.org/doubly-linked-list/",
                            "description": "Comprehensive reference covering insertion, deletion, and circular variations"
                        }
                    ]
                },
                {
                    "name": "Stacks (LIFO Operations)",
                    "description": "LIFO mechanics, stack frames, parentheses validation, postfix evaluation, and monotonic stacks",
                    "difficulty": "Intermediate",
                    "display_order": 5,
                    "materials": [
                        {
                            "title": "Stack Data Structure Explained",
                            "type": "youtube",
                            "url": "https://www.youtube.com/watch?v=I5lq6sCuABE",
                            "description": "Visual explanation of push, pop, peek, and call stack frame management"
                        },
                        {
                            "title": "Programiz - Stack Data Structure Guide",
                            "type": "website",
                            "url": "https://www.programiz.com/dsa/stack",
                            "description": "Detailed illustrations and code examples of array- and list-based stack implementations"
                        }
                    ]
                },
                {
                    "name": "Queues and Deques (FIFO)",
                    "description": "FIFO queues, circular queues, priority queues, double-ended queues (deque), and BFS buffers",
                    "difficulty": "Intermediate",
                    "display_order": 6,
                    "materials": [
                        {
                            "title": "Queue Data Structure in 6 Minutes",
                            "type": "youtube",
                            "url": "https://www.youtube.com/watch?v=D6gu-_tm9g8",
                            "description": "Animation of enqueue and dequeue operations, head/tail pointers, and circular queue wrapping"
                        },
                        {
                            "title": "GeeksforGeeks - Queue Data Structure Complete Reference",
                            "type": "website",
                            "url": "https://www.geeksforgeeks.org/queue-data-structure/",
                            "description": "Tutorial covering linear, circular, double-ended, and priority queue applications"
                        }
                    ]
                },
                {
                    "name": "Hash Tables and Hashing",
                    "description": "Hash functions, load factor, collision resolution (chaining, open addressing), O(1) average lookup",
                    "difficulty": "Intermediate",
                    "display_order": 7,
                    "materials": [
                        {
                            "title": "Hash Tables and Hash Functions Explained",
                            "type": "youtube",
                            "url": "https://www.youtube.com/watch?v=shs0KM3wKv8",
                            "description": "Visual breakdown of hashing keys, buckets, collisions, and load factor rehashing"
                        },
                        {
                            "title": "FreeCodeCamp - How Hash Tables Work Under the Hood",
                            "type": "website",
                            "url": "https://www.freecodecamp.org/news/hash-tables/",
                            "description": "Detailed guide on collision handling, chaining vs open addressing, and complexity"
                        }
                    ]
                },
                {
                    "name": "Binary Trees and Traversals",
                    "description": "Hierarchical structures, tree terminology, depth, height, preorder, inorder, postorder, and BFS level-order",
                    "difficulty": "Advanced",
                    "display_order": 8,
                    "materials": [
                        {
                            "title": "Binary Trees & Traversals Full Guide",
                            "type": "youtube",
                            "url": "https://www.youtube.com/watch?v=fAAZixBzIAI",
                            "description": "Comprehensive tutorial covering recursive depth-first traversals and iterative BFS"
                        },
                        {
                            "title": "Visualgo.net - Binary Tree Visualizer",
                            "type": "website",
                            "url": "https://visualgo.net/en/bst",
                            "description": "Interactive website visualization of binary tree insertion, search, and traversals"
                        }
                    ]
                },
                {
                    "name": "Binary Search Trees (BST)",
                    "description": "BST invariants, lookup, insertion, deletion cases (leaf, single child, two children), balancing intro",
                    "difficulty": "Advanced",
                    "display_order": 9,
                    "materials": [
                        {
                            "title": "Binary Search Tree Operations Visualized",
                            "type": "youtube",
                            "url": "https://www.youtube.com/watch?v=pYT9F8_LFTM",
                            "description": "Step-by-step animations of BST search, min/max finding, and two-child deletion successor swapping"
                        },
                        {
                            "title": "GeeksforGeeks - Binary Search Tree Tutorial",
                            "type": "website",
                            "url": "https://www.geeksforgeeks.org/binary-search-tree-data-structure/",
                            "description": "Comprehensive documentation on BST operations, inorder predecessor/successor, and AVL balancing"
                        }
                    ]
                },
                {
                    "name": "Graphs and Graph Traversals",
                    "description": "Adjacency matrix, adjacency list, BFS, DFS, cycle detection, topological sorting, and shortest path basics",
                    "difficulty": "Advanced",
                    "display_order": 10,
                    "materials": [
                        {
                            "title": "Graph Algorithms for Technical Interviews",
                            "type": "youtube",
                            "url": "https://www.youtube.com/watch?v=tWVWeAqZ0WU",
                            "description": "Comprehensive walkthrough of BFS, DFS, visited sets, and connected components"
                        },
                        {
                            "title": "Khan Academy - Algorithms: Graph Representation",
                            "type": "website",
                            "url": "https://www.khanacademy.org/computing/computer-science/algorithms/graph-representation",
                            "description": "In-depth interactive course explaining directed, undirected, and weighted graph representations"
                        }
                    ]
                }
            ]
        },
        {
            "name": "Database Systems",
            "code": "CS-DBMS-301",
            "description": "Relational algebra, SQL querying, indexing, transactions, and normalization",
            "topics": [
                {
                    "name": "Relational Model and Schemas",
                    "description": "DBMS architecture, schemas, tuples, attributes, tables, relations, and domain constraints",
                    "difficulty": "Beginner",
                    "display_order": 1,
                    "materials": [
                        {
                            "title": "Relational Database Concepts Explained",
                            "type": "youtube",
                            "url": "https://www.youtube.com/watch?v=NvrpuBAMddw",
                            "description": "Intuitive breakdown of relational databases, tables, rows, columns, and primary keys"
                        },
                        {
                            "title": "GeeksforGeeks - Relational Model in DBMS",
                            "type": "website",
                            "url": "https://www.geeksforgeeks.org/relational-model-in-dbms/",
                            "description": "Comprehensive guide to relations, tuples, schemas, relational algebra, and domain constraints"
                        }
                    ]
                },
                {
                    "name": "Basic SQL Queries",
                    "description": "Projection, selection, filtering with operators (AND, OR, LIKE, IN), sorting records with ORDER BY",
                    "difficulty": "Beginner",
                    "display_order": 2,
                    "materials": [
                        {
                            "title": "SQL Tutorial - Full Database Course for Beginners",
                            "type": "youtube",
                            "url": "https://www.youtube.com/watch?v=HXV3zeQKqGY",
                            "description": "FreeCodeCamp YouTube comprehensive walkthrough of SQL queries and relational design"
                        },
                        {
                            "title": "W3Schools SQL Tutorial & Live Editor",
                            "type": "website",
                            "url": "https://www.w3schools.com/sql/",
                            "description": "Interactive website reference with hands-on query execution for all SQL commands"
                        }
                    ]
                },
                {
                    "name": "Aggregate Functions and GROUP BY",
                    "description": "COUNT, SUM, AVG, MIN, MAX, GROUP BY clause, HAVING filter vs WHERE clause",
                    "difficulty": "Beginner",
                    "display_order": 3,
                    "materials": [
                        {
                            "title": "SQL Aggregate Functions and GROUP BY",
                            "type": "youtube",
                            "url": "https://www.youtube.com/watch?v=W_xZJp_C9XQ",
                            "description": "Detailed video tutorial on summarization, grouping rows, and filtering groups with HAVING"
                        },
                        {
                            "title": "PostgreSQL Tutorial - Aggregate Functions & GROUP BY",
                            "type": "website",
                            "url": "https://www.postgresqltutorial.com/postgresql-aggregate-functions/",
                            "description": "Clear technical examples demonstrating aggregate computations across grouped columns"
                        }
                    ]
                },
                {
                    "name": "SQL Joins and Relationships",
                    "description": "INNER JOIN, LEFT OUTER JOIN, RIGHT JOIN, FULL OUTER JOIN, CROSS JOIN, natural joins",
                    "difficulty": "Intermediate",
                    "display_order": 4,
                    "materials": [
                        {
                            "title": "SQL Joins Visualized & Explained",
                            "type": "youtube",
                            "url": "https://www.youtube.com/watch?v=9yeOJ0ZMUYw",
                            "description": "Venn diagrams and practical query animations of INNER, LEFT, RIGHT, and FULL joins"
                        },
                        {
                            "title": "W3Schools SQL Joins Guide",
                            "type": "website",
                            "url": "https://www.w3schools.com/sql/sql_join.asp",
                            "description": "Interactive tutorials with runnable examples for all relational join types"
                        }
                    ]
                },
                {
                    "name": "Subqueries and Nested Queries",
                    "description": "Scalar subqueries, correlated subqueries, EXISTS, IN, ANY, ALL, and Common Table Expressions (CTEs)",
                    "difficulty": "Intermediate",
                    "display_order": 5,
                    "materials": [
                        {
                            "title": "Subqueries in SQL - In-Depth Tutorial",
                            "type": "youtube",
                            "url": "https://www.youtube.com/watch?v=oE_v-s_i3L8",
                            "description": "Comprehensive tutorial on writing scalar, multi-row, and correlated subqueries"
                        },
                        {
                            "title": "GeeksforGeeks - SQL Subquery Reference",
                            "type": "website",
                            "url": "https://www.geeksforgeeks.org/sql-subquery/",
                            "description": "Complete breakdown of nested query execution order, EXISTS operator, and CTEs"
                        }
                    ]
                },
                {
                    "name": "Database Integrity Constraints",
                    "description": "PRIMARY KEY, FOREIGN KEY, UNIQUE, NOT NULL, CHECK constraints, cascade update and delete rules",
                    "difficulty": "Intermediate",
                    "display_order": 6,
                    "materials": [
                        {
                            "title": "Database Constraints in SQL",
                            "type": "youtube",
                            "url": "https://www.youtube.com/watch?v=uK1l0dF3mFE",
                            "description": "Visual explanation of referential integrity, primary keys, and foreign key cascade rules"
                        },
                        {
                            "title": "W3Schools - SQL Constraints Tutorial",
                            "type": "website",
                            "url": "https://www.w3schools.com/sql/sql_constraints.asp",
                            "description": "Reference documentation on creating, altering, and enforcing table constraints"
                        }
                    ]
                },
                {
                    "name": "Database Normalization (1NF, 2NF, 3NF)",
                    "description": "Anomalies (insertion, deletion, update), functional dependencies, 1NF, 2NF, 3NF, BCNF",
                    "difficulty": "Intermediate",
                    "display_order": 7,
                    "materials": [
                        {
                            "title": "Database Normalization - 1NF, 2NF, 3NF Explained",
                            "type": "youtube",
                            "url": "https://www.youtube.com/watch?v=UrYLYV7WSHM",
                            "description": "Step-by-step breakdown of functional dependencies, eliminating redundancy and anomalies"
                        },
                        {
                            "title": "GeeksforGeeks - Normalization in DBMS",
                            "type": "website",
                            "url": "https://www.geeksforgeeks.org/normalization-in-dbms/",
                            "description": "Detailed examples converting unnormalized tables into 1NF, 2NF, 3NF, and BCNF"
                        }
                    ]
                },
                {
                    "name": "Transactions and ACID Properties",
                    "description": "Atomicity, Consistency, Isolation, Durability, COMMIT, ROLLBACK, savepoints, transaction states",
                    "difficulty": "Advanced",
                    "display_order": 8,
                    "materials": [
                        {
                            "title": "ACID Transactions in Databases Explained",
                            "type": "youtube",
                            "url": "https://www.youtube.com/watch?v=pomxJOFLeNk",
                            "description": "Clear conceptual animation explaining transaction boundaries and crash-recovery durability"
                        },
                        {
                            "title": "GeeksforGeeks - ACID Properties in DBMS",
                            "type": "website",
                            "url": "https://www.geeksforgeeks.org/acid-properties-in-dbms/",
                            "description": "Comprehensive guide to transaction states, log-based recovery, and consistency enforcement"
                        }
                    ]
                },
                {
                    "name": "Database Indexing and B-Trees",
                    "description": "Clustered vs non-clustered indexes, B-Tree and B+ Tree structures, index scans vs table scans",
                    "difficulty": "Advanced",
                    "display_order": 9,
                    "materials": [
                        {
                            "title": "How Database Indexes Work Under the Hood",
                            "type": "youtube",
                            "url": "https://www.youtube.com/watch?v=clvir_ptnw8",
                            "description": "Animated walkthrough of B-Tree indexing, leaf nodes, binary search speedup, and index cost"
                        },
                        {
                            "title": "Use The Index, Luke - SQL Indexing Guide",
                            "type": "website",
                            "url": "https://use-the-index-luke.com/",
                            "description": "Gold standard developer guide for database index architecture and query optimization"
                        }
                    ]
                },
                {
                    "name": "Concurrency Control and Locking",
                    "description": "Dirty reads, non-repeatable reads, phantom reads, isolation levels, two-phase locking (2PL), deadlocks",
                    "difficulty": "Advanced",
                    "display_order": 10,
                    "materials": [
                        {
                            "title": "Concurrency Control and Database Locks",
                            "type": "youtube",
                            "url": "https://www.youtube.com/watch?v=yYl3_bS_YvM",
                            "description": "Explaining shared/exclusive locks, 2PL protocol, isolation levels, and deadlock detection"
                        },
                        {
                            "title": "GeeksforGeeks - Concurrency Control Protocols",
                            "type": "website",
                            "url": "https://www.geeksforgeeks.org/concurrency-control-protocol/",
                            "description": "In-depth guide to serializability, read committed, repeatable read, and snapshot isolation"
                        }
                    ]
                }
            ]
        }
    ]

    with get_connection() as conn:
        cursor = conn.cursor()

        # Seed default student if empty
        cursor.execute("SELECT COUNT(*) FROM student")
        if cursor.fetchone()[0] == 0:
            cursor.execute(
                "INSERT INTO student (name, email) VALUES (?, ?)",
                ("Student Learner", "student@personalizedlearning.edu")
            )

        for subj in subjects_data:
            cursor.execute(
                """
                INSERT INTO subject (name, code, description)
                VALUES (?, ?, ?)
                ON CONFLICT(name) DO UPDATE SET
                    code=excluded.code,
                    description=excluded.description
                """,
                (subj["name"], subj["code"], subj["description"])
            )
            cursor.execute("SELECT subject_id FROM subject WHERE name = ?", (subj["name"],))
            subject_id = cursor.fetchone()[0]

            for top in subj["topics"]:
                cursor.execute(
                    """
                    INSERT INTO topic (subject_id, name, description, difficulty, display_order)
                    VALUES (?, ?, ?, ?, ?)
                    ON CONFLICT(subject_id, name) DO UPDATE SET
                        description=excluded.description,
                        difficulty=excluded.difficulty,
                        display_order=excluded.display_order
                    """,
                    (subject_id, top["name"], top["description"], top["difficulty"], top["display_order"])
                )
                cursor.execute(
                    "SELECT topic_id FROM topic WHERE subject_id = ? AND name = ?",
                    (subject_id, top["name"])
                )
                topic_id = cursor.fetchone()[0]

                # Seed Quiz for the topic
                cursor.execute(
                    """
                    INSERT OR IGNORE INTO quiz (topic_id, title, description, difficulty_marks)
                    VALUES (?, ?, ?, ?)
                    """,
                    (
                        topic_id,
                        f"{top['name']} Knowledge Assessment",
                        f"Adaptive spaced repetition assessment evaluating conceptual understanding in {top['name']}",
                        30
                    )
                )

                # Seed Study Materials (Strictly YouTube links and Websites only)
                for mat in top.get("materials", []):
                    mat_type = mat["type"].lower()
                    if mat_type not in ("youtube", "website"):
                        continue

                    cursor.execute(
                        """
                        SELECT material_id FROM study_material
                        WHERE topic_id = ? AND url = ?
                        """,
                        (topic_id, mat["url"])
                    )
                    existing = cursor.fetchone()
                    if not existing:
                        cursor.execute(
                            """
                            INSERT INTO study_material (topic_id, title, type, url, description)
                            VALUES (?, ?, ?, ?, ?)
                            """,
                            (topic_id, mat["title"], mat_type, mat["url"], mat["description"])
                        )

        conn.commit()


# ============================================================================
# Database Helper / Query Functions
# ============================================================================

def get_all_subjects() -> List[Dict[str, Any]]:
    """Return all subjects with their nested topics and study material counts in hierarchical order."""
    with get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM subject ORDER BY name ASC")
        subjects = [dict(row) for row in cursor.fetchall()]

        for subj in subjects:
            cursor.execute(
                """
                SELECT t.*,
                       COUNT(DISTINCT m.material_id) as materials_count,
                       COUNT(DISTINCT q.quiz_id) as quizzes_count
                FROM topic t
                LEFT JOIN study_material m ON t.topic_id = m.topic_id
                LEFT JOIN quiz q ON t.topic_id = q.topic_id
                WHERE t.subject_id = ?
                GROUP BY t.topic_id
                ORDER BY t.display_order ASC, t.name ASC
                """,
                (subj["subject_id"],)
            )
            subj["topics"] = [dict(row) for row in cursor.fetchall()]

        return subjects


def get_subject_hierarchy(subject_name: str) -> List[Dict[str, Any]]:
    """Return all topics in a subject ordered hierarchically from easy to hard."""
    with get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT t.topic_id, t.name, t.description, t.difficulty, t.display_order
            FROM topic t
            JOIN subject s ON t.subject_id = s.subject_id
            WHERE LOWER(s.name) = LOWER(?)
            ORDER BY t.display_order ASC
            """,
            (subject_name,)
        )
        return [dict(row) for row in cursor.fetchall()]


def get_next_topic_in_hierarchy(subject_name: str, current_topic_name: str) -> Optional[Dict[str, Any]]:
    """Find the next topic in the subject's hierarchical learning order."""
    topics = get_subject_hierarchy(subject_name)
    if not topics:
        return None

    current_idx = -1
    for idx, t in enumerate(topics):
        if t["name"].lower() == current_topic_name.lower() or current_topic_name.lower() in t["name"].lower():
            current_idx = idx
            break

    if current_idx != -1 and current_idx + 1 < len(topics):
        return topics[current_idx + 1]

    return None


def get_study_materials(subject_name: str, topic_name: str, material_type: Optional[str] = None) -> List[Dict[str, Any]]:
    """
    Get all study materials for a specific subject and topic.
    Can be filtered by type ('youtube' or 'website').
    """
    with get_connection() as conn:
        cursor = conn.cursor()
        query = """
            SELECT m.material_id, m.title, m.type, m.url, m.description,
                   t.name as topic_name, s.name as subject_name
            FROM study_material m
            JOIN topic t ON m.topic_id = t.topic_id
            JOIN subject s ON t.subject_id = s.subject_id
            WHERE LOWER(s.name) = LOWER(?) AND (LOWER(t.name) = LOWER(?) OR LOWER(t.name) LIKE '%' || LOWER(?) || '%')
        """
        params = [subject_name, topic_name, topic_name]

        if material_type:
            query += " AND m.type = ?"
            params.append(material_type.lower())

        query += " ORDER BY m.type DESC, m.title ASC"
        cursor.execute(query, params)
        return [dict(row) for row in cursor.fetchall()]


def record_learner_progress(student_id: int, subject_name: str, topic_name: str, score: float) -> Dict[str, Any]:
    """
    Record or update a learner's topic progress and schedule next spaced revision.
    """
    with get_connection() as conn:
        cursor = conn.cursor()

        # Ensure student exists
        cursor.execute("SELECT student_id FROM student WHERE student_id = ?", (student_id,))
        if not cursor.fetchone():
            cursor.execute(
                "INSERT OR IGNORE INTO student (student_id, name, email) VALUES (?, ?, ?)",
                (student_id, f"Student {student_id}", f"student{student_id}@learning.edu")
            )

        # Find topic_id (prefer exact topic name match first)
        cursor.execute(
            """
            SELECT t.topic_id, s.subject_id
            FROM topic t
            JOIN subject s ON t.subject_id = s.subject_id
            WHERE LOWER(s.name) = LOWER(?) AND LOWER(t.name) = LOWER(?)
            LIMIT 1
            """,
            (subject_name, topic_name)
        )
        row = cursor.fetchone()
        if not row:
            # Ensure subject exists
            cursor.execute("SELECT subject_id FROM subject WHERE LOWER(name) = LOWER(?)", (subject_name,))
            s_res = cursor.fetchone()
            if not s_res:
                cursor.execute("INSERT OR IGNORE INTO subject (name, code) VALUES (?, ?)", (subject_name, f"SUB-{subject_name[:4].upper()}"))
                cursor.execute("SELECT subject_id FROM subject WHERE name = ?", (subject_name,))
                s_id = cursor.fetchone()[0]
            else:
                s_id = s_res[0]

            # Insert exact topic name so exact lookups and aliases succeed
            cursor.execute("INSERT OR IGNORE INTO topic (subject_id, name) VALUES (?, ?)", (s_id, topic_name))
            cursor.execute("SELECT topic_id, subject_id FROM topic WHERE subject_id = ? AND name = ?", (s_id, topic_name))
            row = cursor.fetchone()
            topic_id = row[0]
        else:
            topic_id = row["topic_id"]
            s_id = row["subject_id"]

        # Ensure student is enrolled in this subject
        cursor.execute(
            """
            INSERT INTO student_subject_enrollment (student_id, subject_id, status)
            VALUES (?, ?, 'Active')
            ON CONFLICT(student_id, subject_id) DO UPDATE SET status = 'Active'
            """,
            (student_id, s_id)
        )

        # Fetch previous revision record for this student and topic
        cursor.execute(
            """
            SELECT current_interval_days
            FROM revision_record
            WHERE student_id = ? AND topic_id = ?
            ORDER BY revision_id DESC LIMIT 1
            """,
            (student_id, topic_id)
        )
        prev_row = cursor.fetchone()
        current_interval = prev_row[0] if prev_row else 0

        # Calculate next review using 1 -> 3 -> 7 -> 30 ladder with regression on fail
        from AI.SpacedRepetition.spaced_repetition_logic import calculate_next_review
        spaced_result = calculate_next_review(score=score, current_interval=current_interval)
        interval_days = spaced_result["next_review_in_days"]

        # Determine status ("Mastered", "In Progress", or "Needs Review")
        if spaced_result["is_mastered"]:
            status = "Mastered"
            mastered_on = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S")
        elif spaced_result["passed"]:
            status = "In Progress"
            mastered_on = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S")
        else:
            status = "Needs Review"
            mastered_on = None

        # Upsert progress
        cursor.execute(
            """
            INSERT INTO learner_topic_progress (student_id, topic_id, score, status, last_reviewed, mastered_on)
            VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP, ?)
            ON CONFLICT(student_id, topic_id) DO UPDATE SET
                score = excluded.score,
                status = excluded.status,
                last_reviewed = CURRENT_TIMESTAMP,
                mastered_on = COALESCE(excluded.mastered_on, learner_topic_progress.mastered_on)
            RETURNING progress_id
            """,
            (student_id, topic_id, score, status, mastered_on)
        )
        res = cursor.fetchone()
        progress_id = res[0] if res else 1

        # Fetch quiz_id
        cursor.execute("SELECT quiz_id FROM quiz WHERE topic_id = ?", (topic_id,))
        q_row = cursor.fetchone()
        quiz_id = q_row[0] if q_row else None

        next_review = (datetime.utcnow() + timedelta(days=interval_days)).strftime("%Y-%m-%d %H:%M:%S")

        cursor.execute(
            """
            INSERT INTO revision_record (student_id, topic_id, quiz_id, progress_id, score, current_interval_days, last_reviewed, next_review)
            VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, ?)
            """,
            (student_id, topic_id, quiz_id, progress_id, score, interval_days, next_review)
        )

        conn.commit()

        # Find next topic in hierarchy if cleared
        next_topic = None
        if spaced_result["passed"]:
            next_topic = get_next_topic_in_hierarchy(subject_name, topic_name)

        return {
            "progress_id": progress_id,
            "student_id": student_id,
            "subject": subject_name,
            "topic": topic_name,
            "score": score,
            "status": status,
            "topic_cleared": spaced_result["passed"],
            "next_topic": next_topic,
            "current_interval_days": interval_days,
            "next_review": next_review,
            "spaced_repetition": spaced_result
        }


def get_student_progress_summary(student_id: int = 1) -> Dict[str, Any]:
    """Retrieve latest active spaced repetition schedule and progress for a student."""
    with get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT p.*, t.name as topic_name, t.display_order, t.difficulty, s.name as subject_name
            FROM learner_topic_progress p
            JOIN topic t ON p.topic_id = t.topic_id
            JOIN subject s ON t.subject_id = s.subject_id
            WHERE p.student_id = ?
            ORDER BY s.name ASC, t.display_order ASC
            """,
            (student_id,)
        )
        progress_list = [dict(row) for row in cursor.fetchall()]

        # Query only the latest active revision record per topic
        cursor.execute(
            """
            SELECT r.*, t.name as topic_name, s.name as subject_name, p.status as topic_status
            FROM revision_record r
            JOIN topic t ON r.topic_id = t.topic_id
            JOIN subject s ON t.subject_id = s.subject_id
            LEFT JOIN learner_topic_progress p ON p.topic_id = t.topic_id AND p.student_id = r.student_id
            WHERE r.revision_id IN (
                SELECT MAX(revision_id)
                FROM revision_record
                WHERE student_id = ?
                GROUP BY topic_id
            )
            ORDER BY r.next_review ASC
            """,
            (student_id,)
        )
        revisions = [dict(row) for row in cursor.fetchall()]

        now_str = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S")
        for rev in revisions:
            target = rev.get("next_review")
            rev["is_due"] = target <= now_str if target else False
            interval = rev.get("current_interval_days", 1)
            if interval == 1:
                rev["interval_label"] = "Tomorrow (1 Day)"
                rev["ladder_step"] = 1
            elif interval == 3:
                rev["interval_label"] = "3 Days Later"
                rev["ladder_step"] = 2
            elif interval == 7:
                rev["interval_label"] = "7 Days Later"
                rev["ladder_step"] = 3
            else:
                rev["interval_label"] = "30 Days Later"
                rev["ladder_step"] = 4

        return {
            "student_id": student_id,
            "progress": progress_list,
            "upcoming_revisions": revisions
        }


# ==============================================================================
# ALTERNATIVE STUDY MATERIALS (For "I'm not ready" & Assessment Retakes)
# Curated diverse secondary materials (alternative videos & interactive websites)
# ==============================================================================
ALTERNATIVE_STUDY_MATERIALS = {
    # OOPS Topics
    "classes and objects": [
        {
            "title": "Object Oriented Programming in Python / Java - Full Course",
            "type": "youtube",
            "url": "https://www.youtube.com/watch?v=Ej_02ICOIgs",
            "description": "freeCodeCamp comprehensive crash course on class blueprints, instantiation, attributes, and methods",
            "is_alternative": True
        },
        {
            "title": "Programiz - Classes and Objects Interactive Guide",
            "type": "website",
            "url": "https://www.programiz.com/python-programming/class",
            "description": "Beginner-friendly step-by-step interactive tutorial with live browser compiler and visual memory breakdown",
            "is_alternative": True
        },
        {
            "title": "W3Schools - Classes & Objects Interactive Practice",
            "type": "website",
            "url": "https://www.w3schools.com/cpp/cpp_classes.asp",
            "description": "Hands-on reference with syntax breakdowns and interactive code exercises",
            "is_alternative": True
        }
    ],
    "constructors and destructors": [
        {
            "title": "Constructors in C++ & Java - Deep Dive with Memory Diagrams",
            "type": "youtube",
            "url": "https://www.youtube.com/watch?v=7krhmsXk0jY",
            "description": "Visual animation of constructor calls, default vs parameterized, and object destruction",
            "is_alternative": True
        },
        {
            "title": "GeeksforGeeks - Constructors in Java In-Depth",
            "type": "website",
            "url": "https://www.geeksforgeeks.org/constructors-in-java/",
            "description": "Detailed tutorial on constructor chaining, copy constructors, and memory allocation",
            "is_alternative": True
        }
    ],
    "encapsulation and data hiding": [
        {
            "title": "Encapsulation Explained with Real World Examples",
            "type": "youtube",
            "url": "https://www.youtube.com/watch?v=F0UVtx8Z_Yw",
            "description": "Clear walkthrough of private variables, access control, and getters/setters",
            "is_alternative": True
        },
        {
            "title": "Tutorialspoint - Encapsulation in OOP",
            "type": "website",
            "url": "https://www.tutorialspoint.com/java/java_encapsulation.htm",
            "description": "Practical examples demonstrating data protection and defensive programming",
            "is_alternative": True
        }
    ],
    "inheritance basics": [
        {
            "title": "Java Inheritance & Super Keyword Tutorial",
            "type": "youtube",
            "url": "https://www.youtube.com/watch?v=9Jp4nhODms4",
            "description": "Step-by-step explanation of code reuse, superclass constructors, and the IS-A relationship",
            "is_alternative": True
        },
        {
            "title": "Baeldung - Guide to Inheritance in Java",
            "type": "website",
            "url": "https://www.baeldung.com/java-inheritance",
            "description": "Comprehensive guide on derived classes, method inheritance, and composition alternatives",
            "is_alternative": True
        }
    ],
    "multilevel and multiple inheritance": [
        {
            "title": "Multiple Inheritance & The Diamond Problem in C++",
            "type": "youtube",
            "url": "https://www.youtube.com/watch?v=rX_H38pZ_5A",
            "description": "Deep dive into virtual base classes, inheritance graphs, and ambiguous member resolution",
            "is_alternative": True
        },
        {
            "title": "JavaTpoint - Multiple Inheritance using Interfaces",
            "type": "website",
            "url": "https://www.javatpoint.com/multiple-inheritance-in-java",
            "description": "Explaining why Java prevents multiple class inheritance and how interfaces solve it",
            "is_alternative": True
        }
    ],
    "method overloading": [
        {
            "title": "Method Overloading vs Overriding with Interview Questions",
            "type": "youtube",
            "url": "https://www.youtube.com/watch?v=xM6p7_K4f7E",
            "description": "Clear differentiation between compile-time overloading and runtime overriding",
            "is_alternative": True
        },
        {
            "title": "GeeksforGeeks - Method Overloading in Java & C++",
            "type": "website",
            "url": "https://www.geeksforgeeks.org/method-overloading-in-java/",
            "description": "Rules for changing parameters, data types, return types, and ambiguity errors",
            "is_alternative": True
        }
    ],
    "method overriding and dynamic dispatch": [
        {
            "title": "Dynamic Method Dispatch & Virtual Tables in C++",
            "type": "youtube",
            "url": "https://www.youtube.com/watch?v=oIV2KchSyGQ",
            "description": "Visual breakdown of vtable pointers, late binding, and runtime polymorphism",
            "is_alternative": True
        },
        {
            "title": "Baeldung - Dynamic Method Dispatch in Java",
            "type": "website",
            "url": "https://www.baeldung.com/java-dynamic-method-dispatch",
            "description": "In-depth guide on runtime resolution of overridden methods",
            "is_alternative": True
        }
    ],
    "abstraction and interfaces": [
        {
            "title": "Abstract Classes vs Interfaces Explained Simply",
            "type": "youtube",
            "url": "https://www.youtube.com/watch?v=Lvnb84UeD2U",
            "description": "Crisp comparison of abstract classes, interface contracts, and implementation blueprints",
            "is_alternative": True
        },
        {
            "title": "GeeksforGeeks - Difference Between Abstract Class and Interface",
            "type": "website",
            "url": "https://www.geeksforgeeks.org/difference-between-abstract-class-and-interface-in-java/",
            "description": "Side-by-side comparison matrix with code examples",
            "is_alternative": True
        }
    ],
    "composition and aggregation": [
        {
            "title": "Composition vs Inheritance - When to Use Which",
            "type": "youtube",
            "url": "https://www.youtube.com/watch?v=wfMtDGfHWpA",
            "description": "Architecture tutorial explaining the HAS-A relationship and loose coupling",
            "is_alternative": True
        },
        {
            "title": "Refactoring Guru - Favor Composition Over Inheritance",
            "type": "website",
            "url": "https://refactoring.guru/design-patterns/composite",
            "description": "Visual OOP architectural patterns for building maintainable systems",
            "is_alternative": True
        }
    ],
    "solid principles and design patterns": [
        {
            "title": "SOLID Principles in 8 Minutes",
            "type": "youtube",
            "url": "https://www.youtube.com/watch?v=TMorUXhYM88",
            "description": "Fast animated walkthrough of Single Responsibility, Open/Closed, Liskov, Interface Segregation, and Dependency Inversion",
            "is_alternative": True
        },
        {
            "title": "Baeldung - The SOLID Principles of Object-Oriented Design",
            "type": "website",
            "url": "https://www.baeldung.com/solid-principles",
            "description": "Comprehensive guide with Java code examples demonstrating each SOLID principle",
            "is_alternative": True
        }
    ],

    # Data Structures Topics
    "arrays and memory layouts": [
        {
            "title": "Data Structures & Algorithms - Arrays Full Course",
            "type": "youtube",
            "url": "https://www.youtube.com/watch?v=zg9ih6SVACc",
            "description": "freeCodeCamp in-depth visual dive into contiguous memory, time complexity, and dynamic arrays",
            "is_alternative": True
        },
        {
            "title": "Programiz - Array Data Structure and Memory Allocation",
            "type": "website",
            "url": "https://www.programiz.com/dsa/arrays",
            "description": "Interactive visual animations of array indexing, traversal, insertion, and deletion",
            "is_alternative": True
        }
    ],
    "strings and string manipulation": [
        {
            "title": "String Algorithms & Two Pointers Masterclass",
            "type": "youtube",
            "url": "https://www.youtube.com/watch?v=jNX_6kC14eA",
            "description": "NeetCode tutorial covering two pointers, sliding window, and string reversal",
            "is_alternative": True
        },
        {
            "title": "GeeksforGeeks - String Algorithms & Top Interview Problems",
            "type": "website",
            "url": "https://www.geeksforgeeks.org/string-data-structure/",
            "description": "Comprehensive reference covering immutable strings, string builder, and anagram matching",
            "is_alternative": True
        }
    ],
    "singly linked lists": [
        {
            "title": "Linked List Implementation in C & C++",
            "type": "youtube",
            "url": "https://www.youtube.com/watch?v=vcQIFT79_50",
            "description": "mycodeschool legendary tutorial on node pointers, heap allocation, and list traversals",
            "is_alternative": True
        },
        {
            "title": "GeeksforGeeks - Singly Linked List Operations with Visualizations",
            "type": "website",
            "url": "https://www.geeksforgeeks.org/singly-linked-list-tutorial/",
            "description": "Visual illustrations of inserting at head, middle, tail, and list reversal",
            "is_alternative": True
        }
    ],
    "doubly and circular linked lists": [
        {
            "title": "Doubly Linked List Implementation & Reversal",
            "type": "youtube",
            "url": "https://www.youtube.com/watch?v=JdQeNxWCguQ",
            "description": "Abdul Bari step-by-step memory pointer management and edge cases",
            "is_alternative": True
        },
        {
            "title": "Programiz - Doubly Linked List Guide with Memory Diagrams",
            "type": "website",
            "url": "https://www.programiz.com/dsa/doubly-linked-list",
            "description": "Detailed diagrams and code examples of forward and backward node manipulation",
            "is_alternative": True
        }
    ],
    "stacks (lifo operations)": [
        {
            "title": "Stack Data Structure - Implementation and Applications",
            "type": "youtube",
            "url": "https://www.youtube.com/watch?v=F1F2imiOJfk",
            "description": "mycodeschool explanation of push, pop, postfix evaluation, and balanced parentheses",
            "is_alternative": True
        },
        {
            "title": "GeeksforGeeks - Stack Data Structure Guide",
            "type": "website",
            "url": "https://www.geeksforgeeks.org/stack-data-structure/",
            "description": "Complete reference on stack operations, call stack mechanics, and complexity",
            "is_alternative": True
        }
    ],
    "queues and deques (fifo)": [
        {
            "title": "Queue Implementation using Arrays and Linked Lists",
            "type": "youtube",
            "url": "https://www.youtube.com/watch?v=okr-XE8yTO8",
            "description": "mycodeschool animated explanation of circular queues, front/rear pointers, and BFS queues",
            "is_alternative": True
        },
        {
            "title": "Programiz - Circular Queue and Deque Implementation",
            "type": "website",
            "url": "https://www.programiz.com/dsa/circular-queue",
            "description": "Illustrated diagrams showing circular wrapping and double-ended queue mechanics",
            "is_alternative": True
        }
    ],
    "hash tables and hashing": [
        {
            "title": "Hash Tables - Harvard CS50 Lecture",
            "type": "youtube",
            "url": "https://www.youtube.com/watch?v=h2d9b_nEzoA",
            "description": "Harvard CS50 deep dive into hash functions, collision chains, and constant-time search",
            "is_alternative": True
        },
        {
            "title": "GeeksforGeeks - Hashing Data Structure and Collision Resolution",
            "type": "website",
            "url": "https://www.geeksforgeeks.org/hashing-data-structure/",
            "description": "Guide to separate chaining, open addressing, probing, and load factor resizing",
            "is_alternative": True
        }
    ],
    "binary trees and traversals": [
        {
            "title": "Binary Tree Traversals - Inorder, Preorder, Postorder",
            "type": "youtube",
            "url": "https://www.youtube.com/watch?v=gm8DUJJhmY4",
            "description": "mycodeschool visual explanation of recursive depth-first traversals and call stack state",
            "is_alternative": True
        },
        {
            "title": "Programiz - Tree Traversals with Interactive Animations",
            "type": "website",
            "url": "https://www.programiz.com/dsa/tree-traversal",
            "description": "Interactive animations stepping through every node visit in BFS and DFS",
            "is_alternative": True
        }
    ],
    "binary search trees (bst)": [
        {
            "title": "Binary Search Tree Operations and Balancing",
            "type": "youtube",
            "url": "https://www.youtube.com/watch?v=pYT9F8_LFTM",
            "description": "Abdul Bari comprehensive walkthrough of BST property, insertion, search, and deletion",
            "is_alternative": True
        },
        {
            "title": "GeeksforGeeks - Binary Search Tree Complete Guide",
            "type": "website",
            "url": "https://www.geeksforgeeks.org/binary-search-tree-data-structure/",
            "description": "In-depth guide with code implementations and predecessor/successor logic",
            "is_alternative": True
        }
    ],
    "graphs and graph traversals": [
        {
            "title": "Graph Algorithms - BFS and DFS in 10 Minutes",
            "type": "youtube",
            "url": "https://www.youtube.com/watch?v=TIbUeeksXcI",
            "description": "WilliamFiset animated tutorial on adjacency matrices, adjacency lists, BFS queues, and DFS stacks",
            "is_alternative": True
        },
        {
            "title": "GeeksforGeeks - Graph Data Structure and Traversal Algorithms",
            "type": "website",
            "url": "https://www.geeksforgeeks.org/graph-data-structure-and-algorithms/",
            "description": "Complete tutorial on connected components, cycle detection, and shortest paths",
            "is_alternative": True
        }
    ],

    # Database Systems Topics
    "relational model and schemas": [
        {
            "title": "Relational Model & Relational Algebra in DBMS",
            "type": "youtube",
            "url": "https://www.youtube.com/watch?v=0k5kP0e7Kps",
            "description": "Gate Smashers comprehensive explanation of relations, tuples, attributes, and schemas",
            "is_alternative": True
        },
        {
            "title": "GeeksforGeeks - Relational Model Concepts in DBMS",
            "type": "website",
            "url": "https://www.geeksforgeeks.org/relational-model-in-dbms/",
            "description": "Clear guide on candidate keys, primary keys, schema diagrams, and relational algebra",
            "is_alternative": True
        }
    ],
    "basic sql queries": [
        {
            "title": "SQL Basics Tutorial for Beginners - Full Course",
            "type": "youtube",
            "url": "https://www.youtube.com/watch?v=HXV3zeRR3h4",
            "description": "freeCodeCamp beginner course on SELECT, WHERE, ORDER BY, and basic data filtering",
            "is_alternative": True
        },
        {
            "title": "W3Schools - SQL Tutorial and Interactive Try-It Editor",
            "type": "website",
            "url": "https://www.w3schools.com/sql/",
            "description": "Interactive browser SQL console to practice writing queries with immediate feedback",
            "is_alternative": True
        }
    ],
    "aggregate functions and group by": [
        {
            "title": "SQL Aggregate Functions (COUNT, SUM, AVG) & HAVING",
            "type": "youtube",
            "url": "https://www.youtube.com/watch?v=Yh4CrPHVBdE",
            "description": "Alex The Analyst tutorial explaining aggregate grouping, filtering groups, and NULL handling",
            "is_alternative": True
        },
        {
            "title": "PostgreSQL Tutorial - SQL Aggregate Functions with Examples",
            "type": "website",
            "url": "https://www.postgresqltutorial.com/postgresql-aggregate-functions/",
            "description": "Comprehensive reference on grouping syntax, scalar expressions, and aggregation filters",
            "is_alternative": True
        }
    ],
    "sql joins and relationships": [
        {
            "title": "SQL Joins Visualized (INNER, LEFT, RIGHT, FULL OUTER)",
            "type": "youtube",
            "url": "https://www.youtube.com/watch?v=9yeOJ0ZMUYw",
            "description": "Kevin Stratvert visual Venn diagrams and table matching animations",
            "is_alternative": True
        },
        {
            "title": "W3Schools - SQL Joins Visual Reference & Examples",
            "type": "website",
            "url": "https://www.w3schools.com/sql/sql_join.asp",
            "description": "Visual cheat sheet and interactive exercises for multi-table relationships",
            "is_alternative": True
        }
    ],
    "subqueries and nested queries": [
        {
            "title": "SQL Subqueries (Correlated & Non-Correlated) Explained",
            "type": "youtube",
            "url": "https://www.youtube.com/watch?v=bEbTfG20XmQ",
            "description": "Step-by-step breakdown of WHERE clause subqueries, EXISTS operators, and query execution plans",
            "is_alternative": True
        },
        {
            "title": "GeeksforGeeks - SQL Correlated Subqueries with Examples",
            "type": "website",
            "url": "https://www.geeksforgeeks.org/sql-correlated-subqueries/",
            "description": "Detailed guide on row-by-row subquery evaluation and performance optimization",
            "is_alternative": True
        }
    ],
    "database integrity constraints": [
        {
            "title": "Primary Key, Foreign Key & Unique Constraints",
            "type": "youtube",
            "url": "https://www.youtube.com/watch?v=i9Q_2V394d0",
            "description": "Gate Smashers explanation of entity integrity, referential integrity, and cascading delete",
            "is_alternative": True
        },
        {
            "title": "Tutorialspoint - DBMS Keys and Constraints",
            "type": "website",
            "url": "https://www.tutorialspoint.com/dbms/dbms_keys.htm",
            "description": "Reference tutorial detailing CHECK constraints, default values, and foreign key rules",
            "is_alternative": True
        }
    ],
    "database normalization (1nf, 2nf, 3nf)": [
        {
            "title": "Database Normalization - 1NF, 2NF, 3NF, BCNF",
            "type": "youtube",
            "url": "https://www.youtube.com/watch?v=UrYLYV7WSHM",
            "description": "Decomplexify animated tutorial on functional dependencies, prime attributes, and anomalies",
            "is_alternative": True
        },
        {
            "title": "GeeksforGeeks - Database Normalization with Practice Problems",
            "type": "website",
            "url": "https://www.geeksforgeeks.org/introduction-of-database-normalization/",
            "description": "Worked-out examples showing how to decompose tables without data loss",
            "is_alternative": True
        }
    ],
    "transactions and acid properties": [
        {
            "title": "ACID Properties in DBMS - Atomicity, Consistency, Isolation, Durability",
            "type": "youtube",
            "url": "https://www.youtube.com/watch?v=pomxJOFLeNk",
            "description": "Gate Smashers conceptual video on transaction states, rollback, and write-ahead logging",
            "is_alternative": True
        },
        {
            "title": "GeeksforGeeks - ACID Properties in DBMS",
            "type": "website",
            "url": "https://www.geeksforgeeks.org/acid-properties-in-dbms/",
            "description": "Complete breakdown of transaction boundaries, commit states, and durability guarantees",
            "is_alternative": True
        }
    ],
    "database indexing and b-trees": [
        {
            "title": "Database Indexing Explained - B-Trees and Hash Indexes",
            "type": "youtube",
            "url": "https://www.youtube.com/watch?v=-qNSXK7s7_w",
            "description": "Hussein Nasser architectural walkthrough of clustered vs non-clustered indexes and seek operations",
            "is_alternative": True
        },
        {
            "title": "Use The Index, Luke! - A Guide to Database Performance",
            "type": "website",
            "url": "https://use-the-index-luke.com/",
            "description": "The gold-standard developer guide to index mechanics, execution plans, and query speedups",
            "is_alternative": True
        }
    ],
    "concurrency control and locking": [
        {
            "title": "Concurrency Control Protocols & Two-Phase Locking (2PL)",
            "type": "youtube",
            "url": "https://www.youtube.com/watch?v=yYl3_bS_YvM",
            "description": "Gate Smashers explanation of shared locks, exclusive locks, growing/shrinking phases, and deadlocks",
            "is_alternative": True
        },
        {
            "title": "GeeksforGeeks - Concurrency Control Protocols in DBMS",
            "type": "website",
            "url": "https://www.geeksforgeeks.org/concurrency-control-protocols-in-dbms/",
            "description": "Reference tutorial detailing timestamp ordering, multi-version concurrency control (MVCC), and isolation levels",
            "is_alternative": True
        }
    ],
}


def get_alternative_study_materials(subject_name: str, topic_name: str) -> List[Dict[str, Any]]:
    """
    Retrieve alternative study materials for a topic when the learner is not ready
    or failed an assessment (< 40%).
    """
    key = topic_name.strip().lower()
    
    # Check exact or partial match in alternative materials catalog
    for topic_key, materials in ALTERNATIVE_STUDY_MATERIALS.items():
        if topic_key in key or key in topic_key:
            return [
                {
                    **mat,
                    "subject_name": subject_name,
                    "topic_name": topic_name,
                    "material_id": f"alt-{idx+1}",
                }
                for idx, mat in enumerate(materials)
            ]

    # Dynamic fallback alternative materials
    return [
        {
            "material_id": "alt-gen-1",
            "title": f"{topic_name} - Visual Crash Course",
            "type": "youtube",
            "url": f"https://www.youtube.com/results?search_query={topic_name.replace(' ', '+')}+tutorial",
            "description": f"Curated alternative video tutorial explaining {topic_name} fundamentals and applications step-by-step",
            "subject_name": subject_name,
            "topic_name": topic_name,
            "is_alternative": True
        },
        {
            "material_id": "alt-gen-2",
            "title": f"GeeksforGeeks - {topic_name} In-Depth Guide",
            "type": "website",
            "url": f"https://www.geeksforgeeks.org/{topic_name.lower().replace(' ', '-')}/",
            "description": f"Comprehensive written guide and interactive coding examples on {topic_name}",
            "subject_name": subject_name,
            "topic_name": topic_name,
            "is_alternative": True
        },
        {
            "material_id": "alt-gen-3",
            "title": f"W3Schools - {topic_name} Reference & Practice",
            "type": "website",
            "url": f"https://www.w3schools.com/",
            "description": f"Interactive exercises and documentation for hands-on mastery of {topic_name}",
            "subject_name": subject_name,
            "topic_name": topic_name,
            "is_alternative": True
        }
    ]


# ==============================================================================
# ADMIN DASHBOARD & ENROLLMENT ANALYTICS QUERIES
# ==============================================================================

def get_admin_dashboard_summary() -> Dict[str, Any]:
    """
    Aggregate summary metrics for the Admin Dashboard:
    - Total students enrolled
    - Active subject enrollments count
    - Topics cleared & topics needing review
    - Critical low score count (< 40%)
    - Platform-wide average score
    - Subject enrollment breakdown with completion stats
    - Recent assessment & revision activity stream
    """
    with get_connection() as conn:
        cursor = conn.cursor()

        # 1. Total Students
        cursor.execute("SELECT COUNT(*) FROM student")
        total_students = cursor.fetchone()[0]

        # 2. Total Subject Enrollments
        cursor.execute("SELECT COUNT(*) FROM student_subject_enrollment WHERE status = 'Active'")
        total_enrollments = cursor.fetchone()[0]

        # 3. Overall Topic Progress Metrics
        cursor.execute("""
            SELECT 
                COUNT(*) as total_attempts,
                SUM(CASE WHEN score >= 70.0 THEN 1 ELSE 0 END) as cleared_count,
                SUM(CASE WHEN score < 70.0 AND score >= 40.0 THEN 1 ELSE 0 END) as review_count,
                SUM(CASE WHEN score < 40.0 THEN 1 ELSE 0 END) as critical_fail_count,
                AVG(score) as avg_score
            FROM learner_topic_progress
        """)
        prog_row = cursor.fetchone()
        topics_cleared = prog_row["cleared_count"] or 0
        needs_review = prog_row["review_count"] or 0
        critical_fail = prog_row["critical_fail_count"] or 0
        avg_platform_score = round(prog_row["avg_score"] or 0.0, 1)

        # 4. Subject-by-Subject Breakdown
        cursor.execute("SELECT subject_id, name, code, description FROM subject ORDER BY name ASC")
        subjects = [dict(r) for r in cursor.fetchall()]

        subjects_breakdown = []
        for s in subjects:
            s_id = s["subject_id"]
            s_name = s["name"]

            # Number of enrolled students
            cursor.execute(
                "SELECT COUNT(DISTINCT student_id) FROM student_subject_enrollment WHERE subject_id = ? AND status = 'Active'",
                (s_id,)
            )
            enrolled_count = cursor.fetchone()[0]

            # Total topics in this subject (always 10)
            cursor.execute("SELECT COUNT(*) FROM topic WHERE subject_id = ?", (s_id,))
            total_topics_in_subj = cursor.fetchone()[0] or 10

            # Progress metrics for this subject
            cursor.execute("""
                SELECT 
                    COUNT(p.progress_id) as total_progress,
                    SUM(CASE WHEN p.score >= 70.0 THEN 1 ELSE 0 END) as cleared,
                    AVG(p.score) as subj_avg,
                    SUM(CASE WHEN p.score < 40.0 THEN 1 ELSE 0 END) as low_scores
                FROM learner_topic_progress p
                JOIN topic t ON p.topic_id = t.topic_id
                WHERE t.subject_id = ?
            """, (s_id,))
            subj_stat = cursor.fetchone()

            cleared_subj = subj_stat["cleared"] or 0
            subj_avg = round(subj_stat["subj_avg"] or 0.0, 1)
            low_scores_subj = subj_stat["low_scores"] or 0

            # Calculate completion percentage across enrolled cohort
            potential_completions = enrolled_count * total_topics_in_subj
            completion_rate = round((cleared_subj / potential_completions * 100), 1) if potential_completions > 0 else 0.0

            subjects_breakdown.append({
                "subject_id": s_id,
                "name": s_name,
                "code": s["code"],
                "description": s["description"],
                "enrolled_students": enrolled_count,
                "total_topics": total_topics_in_subj,
                "cleared_topics": cleared_subj,
                "average_score": subj_avg,
                "completion_rate": completion_rate,
                "critical_fails": low_scores_subj
            })

        # 5. Recent Activity Feed (Latest assessment and revision submissions)
        cursor.execute("""
            SELECT 
                r.revision_id,
                r.student_id,
                st.name as student_name,
                st.email as student_email,
                s.name as subject_name,
                t.name as topic_name,
                r.score,
                r.current_interval_days,
                r.last_reviewed,
                r.next_review
            FROM revision_record r
            JOIN student st ON r.student_id = st.student_id
            JOIN topic t ON r.topic_id = t.topic_id
            JOIN subject s ON t.subject_id = s.subject_id
            ORDER BY r.revision_id DESC
            LIMIT 15
        """)
        recent_activity = []
        for row in cursor.fetchall():
            item = dict(row)
            score = item.get("score", 0.0)
            item["passed"] = score >= 70.0
            item["is_critical_fail"] = score < 40.0
            recent_activity.append(item)

        return {
            "total_students": total_students,
            "total_enrollments": total_enrollments,
            "topics_cleared": topics_cleared,
            "topics_needing_review": needs_review,
            "critical_fail_count": critical_fail,
            "average_score": avg_platform_score,
            "subjects_breakdown": subjects_breakdown,
            "recent_activity": recent_activity
        }


def get_all_students_admin(search: Optional[str] = None, subject_filter: Optional[str] = None) -> List[Dict[str, Any]]:
    """
    Retrieve comprehensive student roster for the Admin Dashboard.
    Shows enrolled subjects, topics progress, average scores, and status per student.
    Excludes administrator accounts from the learner roster.
    Supports filtering by search query (name/email/roll) and subject name.
    """
    with get_connection() as conn:
        cursor = conn.cursor()

        query = """
            SELECT student_id, name, email, roll_number, branch, role, joined_on 
            FROM student 
            WHERE (role IS NULL OR role != 'admin')
              AND LOWER(email) != 'admin@personalizedlearning.edu'
              AND LOWER(name) NOT LIKE '%pragnya%'
        """
        params = []

        if search:
            query += " AND (LOWER(name) LIKE ? OR LOWER(email) LIKE ? OR LOWER(COALESCE(roll_number, '')) LIKE ?)"
            s_param = f"%{search.strip().lower()}%"
            params.extend([s_param, s_param, s_param])

        query += " ORDER BY joined_on DESC, student_id DESC"
        cursor.execute(query, params)
        students = [dict(r) for r in cursor.fetchall()]

        results = []
        for stud in students:
            stud_id = stud["student_id"]

            # Fetch enrolled subjects
            cursor.execute("""
                SELECT s.subject_id, s.name as subject_name, s.code, e.status, e.enrolled_on
                FROM student_subject_enrollment e
                JOIN subject s ON e.subject_id = s.subject_id
                WHERE e.student_id = ?
                ORDER BY s.name ASC
            """, (stud_id,))
            enrolled_rows = [dict(r) for r in cursor.fetchall()]

            # Also check if student has progress in subjects not explicitly in enrollment table
            cursor.execute("""
                SELECT DISTINCT s.subject_id, s.name as subject_name, s.code
                FROM learner_topic_progress p
                JOIN topic t ON p.topic_id = t.topic_id
                JOIN subject s ON t.subject_id = s.subject_id
                WHERE p.student_id = ?
            """, (stud_id,))
            progress_subjects = [dict(r) for r in cursor.fetchall()]
            
            # Combine subjects
            enrolled_subj_ids = {e["subject_id"] for e in enrolled_rows}
            for ps in progress_subjects:
                if ps["subject_id"] not in enrolled_subj_ids:
                    enrolled_rows.append({
                        "subject_id": ps["subject_id"],
                        "subject_name": ps["subject_name"],
                        "code": ps["code"],
                        "status": "Active",
                        "enrolled_on": stud["joined_on"]
                    })
                    enrolled_subj_ids.add(ps["subject_id"])

            # Filter by subject if specified
            if subject_filter and subject_filter != "all":
                has_subj = any(e["subject_name"].lower() == subject_filter.lower() for e in enrolled_rows)
                if not has_subj:
                    continue

            # Compute detailed subject progress for this student
            enrolled_details = []
            total_cleared_student = 0
            total_attempted_student = 0
            critical_fails_student = 0
            student_scores = []

            for es in enrolled_rows:
                s_id = es["subject_id"]
                s_name = es["subject_name"]

                cursor.execute("""
                    SELECT 
                        COUNT(p.progress_id) as attempted,
                        SUM(CASE WHEN p.score >= 70.0 THEN 1 ELSE 0 END) as cleared,
                        SUM(CASE WHEN p.score < 40.0 THEN 1 ELSE 0 END) as low_scores,
                        AVG(p.score) as subj_avg
                    FROM learner_topic_progress p
                    JOIN topic t ON p.topic_id = t.topic_id
                    WHERE p.student_id = ? AND t.subject_id = ?
                """, (stud_id, s_id))
                st_stat = cursor.fetchone()

                cleared = st_stat["cleared"] or 0
                attempted = st_stat["attempted"] or 0
                low_scores = st_stat["low_scores"] or 0
                subj_avg = round(st_stat["subj_avg"] or 0.0, 1)

                total_cleared_student += cleared
                total_attempted_student += attempted
                critical_fails_student += low_scores
                if st_stat["subj_avg"] is not None:
                    student_scores.append(subj_avg)

                progress_pct = round((cleared / 10.0) * 100, 1)

                enrolled_details.append({
                    "subject_id": s_id,
                    "subject_name": s_name,
                    "code": es["code"],
                    "status": es.get("status", "Active"),
                    "enrolled_on": es.get("enrolled_on"),
                    "topics_cleared": cleared,
                    "total_topics": 10,
                    "progress_percentage": progress_pct,
                    "average_score": subj_avg,
                    "has_critical_fail": (low_scores > 0)
                })

            overall_avg = round(sum(student_scores) / len(student_scores), 1) if student_scores else 0.0

            # Last activity timestamp
            cursor.execute("""
                SELECT MAX(last_reviewed) FROM (
                    SELECT last_reviewed FROM learner_topic_progress WHERE student_id = ?
                    UNION ALL
                    SELECT last_reviewed FROM revision_record WHERE student_id = ?
                )
            """, (stud_id, stud_id))
            last_act_row = cursor.fetchone()
            last_active = last_act_row[0] if last_act_row and last_act_row[0] else stud["joined_on"]

            # Overall status label
            if critical_fails_student > 0:
                overall_status = "Needs Review (<40%)"
            elif total_cleared_student >= 10:
                overall_status = "Mastered"
            elif total_attempted_student > 0:
                overall_status = "On Track"
            else:
                overall_status = "Just Enrolled"

            results.append({
                "student_id": stud_id,
                "name": stud["name"],
                "email": stud["email"],
                "roll_number": stud.get("roll_number") or f"CS20240{stud_id}",
                "branch": stud.get("branch") or "Computer Science",
                "role": stud.get("role") or "student",
                "joined_on": stud["joined_on"],
                "enrolled_subjects": enrolled_details,
                "total_enrolled_subjects": len(enrolled_details),
                "total_topics_cleared": total_cleared_student,
                "total_topics_attempted": total_attempted_student,
                "critical_fail_count": critical_fails_student,
                "average_score": overall_avg,
                "last_active": last_active,
                "overall_status": overall_status
            })

        return results


def get_student_detail_admin(student_id: int) -> Optional[Dict[str, Any]]:
    """
    Retrieve full drilldown progress for a specific student for Admin view:
    - Student profile details (name, email, roll_number, branch, joined_on)
    - Subject-by-subject topics breakdown (score, status, next review date, interval)
    - Complete test revision history
    """
    with get_connection() as conn:
        cursor = conn.cursor()

        cursor.execute("""
            SELECT student_id, name, email, roll_number, branch, role, joined_on 
            FROM student 
            WHERE student_id = ?
        """, (student_id,))
        student_row = cursor.fetchone()
        if not student_row:
            return None

        student = dict(student_row)

        # Get all subjects
        cursor.execute("SELECT subject_id, name, code, description FROM subject ORDER BY name ASC")
        all_subjects = [dict(r) for r in cursor.fetchall()]

        subjects_data = []
        total_cleared = 0
        total_needs_review = 0
        total_critical_fails = 0
        all_scores = []

        for s in all_subjects:
            s_id = s["subject_id"]
            s_name = s["name"]

            # Check enrollment
            cursor.execute(
                "SELECT status, enrolled_on FROM student_subject_enrollment WHERE student_id = ? AND subject_id = ?",
                (student_id, s_id)
            )
            enroll_row = cursor.fetchone()
            is_enrolled = enroll_row is not None
            enroll_status = enroll_row["status"] if enroll_row else "Not Enrolled"

            # Fetch all 10 topics for this subject with student's progress
            cursor.execute("""
                SELECT 
                    t.topic_id,
                    t.name as topic_name,
                    t.display_order,
                    t.difficulty,
                    t.description,
                    p.progress_id,
                    p.score,
                    p.status as topic_status,
                    p.last_reviewed,
                    p.mastered_on,
                    r.current_interval_days,
                    r.next_review
                FROM topic t
                LEFT JOIN learner_topic_progress p ON t.topic_id = p.topic_id AND p.student_id = ?
                LEFT JOIN revision_record r ON r.revision_id = (
                    SELECT MAX(revision_id) FROM revision_record WHERE student_id = ? AND topic_id = t.topic_id
                )
                WHERE t.subject_id = ?
                ORDER BY t.display_order ASC
            """, (student_id, student_id, s_id))
            topics_list = []
            subj_cleared = 0
            subj_attempted = 0
            subj_scores = []

            for t_row in cursor.fetchall():
                t = dict(t_row)
                score = t.get("score")
                status = t.get("topic_status") or "Not Started"
                t["status"] = status

                if score is not None:
                    subj_attempted += 1
                    subj_scores.append(score)
                    all_scores.append(score)
                    if score >= 70.0:
                        subj_cleared += 1
                        total_cleared += 1
                    elif score < 40.0:
                        total_critical_fails += 1
                        total_needs_review += 1
                    else:
                        total_needs_review += 1

                topics_list.append(t)

            subj_avg = round(sum(subj_scores) / len(subj_scores), 1) if subj_scores else 0.0
            progress_pct = round((subj_cleared / len(topics_list) * 100), 1) if topics_list else 0.0

            subjects_data.append({
                "subject_id": s_id,
                "subject_name": s_name,
                "code": s["code"],
                "description": s["description"],
                "is_enrolled": is_enrolled or (subj_attempted > 0),
                "enrollment_status": enroll_status if is_enrolled else ("Active" if subj_attempted > 0 else "Not Enrolled"),
                "enrolled_on": enroll_row["enrolled_on"] if enroll_row else None,
                "topics_cleared": subj_cleared,
                "total_topics": len(topics_list),
                "progress_percentage": progress_pct,
                "average_score": subj_avg,
                "topics": topics_list
            })

        # Recent test history
        cursor.execute("""
            SELECT 
                r.revision_id,
                s.name as subject_name,
                t.name as topic_name,
                r.score,
                r.current_interval_days,
                r.last_reviewed,
                r.next_review
            FROM revision_record r
            JOIN topic t ON r.topic_id = t.topic_id
            JOIN subject s ON t.subject_id = s.subject_id
            WHERE r.student_id = ?
            ORDER BY r.revision_id DESC
        """, (student_id,))
        test_history = [dict(r) for r in cursor.fetchall()]

        avg_overall = round(sum(all_scores) / len(all_scores), 1) if all_scores else 0.0

        return {
            "student": student,
            "summary": {
                "total_cleared": total_cleared,
                "total_needs_review": total_needs_review,
                "critical_fails": total_critical_fails,
                "average_score": avg_overall,
                "total_tests_taken": len(test_history)
            },
            "subjects": subjects_data,
            "test_history": test_history
        }


def register_new_student(
    name: str,
    email: str,
    roll_number: str,
    branch: str,
    subject_name: str = "OOPS"
) -> Dict[str, Any]:
    """
    Register a new student account in the database and automatically enroll them
    in their selected primary course. Captures exact signup date/time so the
    Admin Dashboard immediately displays their enrollment, branch, and status.
    """
    with get_connection() as conn:
        cursor = conn.cursor()

        # Check for existing email
        cursor.execute("SELECT student_id, role FROM student WHERE LOWER(email) = LOWER(?)", (email.strip(),))
        existing = cursor.fetchone()
        if existing:
            raise ValueError(f"An account with email '{email.strip()}' already exists.")

        # Find requested subject or default to first
        cursor.execute("SELECT subject_id, name, code FROM subject WHERE LOWER(name) = LOWER(?)", (subject_name.strip(),))
        subj = cursor.fetchone()
        if not subj:
            cursor.execute("SELECT subject_id, name, code FROM subject ORDER BY subject_id ASC LIMIT 1")
            subj = cursor.fetchone()
            if not subj:
                raise ValueError(f"Subject '{subject_name}' could not be resolved.")

        current_time = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

        cursor.execute("""
            INSERT INTO student (name, email, roll_number, branch, role, joined_on)
            VALUES (?, ?, ?, ?, 'student', ?)
        """, (name.strip(), email.strip(), roll_number.strip(), branch.strip(), current_time))
        new_student_id = cursor.lastrowid

        # Automatically enroll student into chosen subject track
        cursor.execute("""
            INSERT INTO student_subject_enrollment (student_id, subject_id, enrolled_on, status)
            VALUES (?, ?, ?, 'Active')
        """, (new_student_id, subj["subject_id"], current_time))

        conn.commit()

        return {
            "student_id": new_student_id,
            "name": name.strip(),
            "email": email.strip(),
            "roll_number": roll_number.strip(),
            "branch": branch.strip(),
            "role": "student",
            "joined_on": current_time,
            "enrolled_subject": subj["name"],
            "enrolled_subject_code": subj["code"]
        }


def enroll_student_in_subject(student_id: int, subject_name: str, status: str = "Active") -> Dict[str, Any]:
    """Enroll a student in a subject and return confirmation."""
    with get_connection() as conn:
        cursor = conn.cursor()

        # Find subject
        cursor.execute("SELECT subject_id, name, code FROM subject WHERE LOWER(name) = LOWER(?)", (subject_name,))
        subj = cursor.fetchone()
        if not subj:
            raise ValueError(f"Subject '{subject_name}' not found.")

        s_id = subj["subject_id"]

        # Ensure student exists
        cursor.execute("SELECT student_id, name FROM student WHERE student_id = ?", (student_id,))
        stud = cursor.fetchone()
        if not stud:
            cursor.execute(
                "INSERT INTO student (student_id, name, email, role, joined_on) VALUES (?, ?, ?, 'student', CURRENT_TIMESTAMP)",
                (student_id, f"Student {student_id}", f"student{student_id}@learning.edu")
            )

        cursor.execute("""
            INSERT INTO student_subject_enrollment (student_id, subject_id, status)
            VALUES (?, ?, ?)
            ON CONFLICT(student_id, subject_id) DO UPDATE SET status = excluded.status
        """, (student_id, s_id, status))
        conn.commit()

        return {
            "success": True,
            "student_id": student_id,
            "subject_id": s_id,
            "subject_name": subj["name"],
            "status": status
        }


def seed_admin_demo_cohort():
    """
    Seed realistic student cohort with enrollments and progress to populate
    the Admin Dashboard with rich, diverse data.
    """
    demo_students = [
        {
            "id": 1,
            "name": "Student Learner",
            "email": "student@personalizedlearning.edu",
            "enrollments": [
                {"subject": "OOPS", "cleared_count": 4, "scores": [80.0, 75.0, 85.0, 70.0, 35.0]},
                {"subject": "Data Structures", "cleared_count": 2, "scores": [70.0, 80.0, 60.0]}
            ]
        },
        {
            "id": 2,
            "name": "Alex Chen",
            "email": "alex.chen@university.edu",
            "enrollments": [
                {"subject": "OOPS", "cleared_count": 8, "scores": [90.0, 85.0, 95.0, 80.0, 85.0, 90.0, 75.0, 80.0]},
                {"subject": "Data Structures", "cleared_count": 7, "scores": [85.0, 90.0, 80.0, 75.0, 85.0, 90.0, 80.0]}
            ]
        },
        {
            "id": 3,
            "name": "Priya Sharma",
            "email": "priya.sharma@techinst.edu",
            "enrollments": [
                {"subject": "OOPS", "cleared_count": 1, "scores": [35.0]} # Critical fail < 40% on Classes & Objects
            ]
        },
        {
            "id": 4,
            "name": "David Miller",
            "email": "david.m@college.edu",
            "enrollments": [
                {"subject": "Database Systems", "cleared_count": 6, "scores": [80.0, 85.0, 75.0, 90.0, 85.0, 70.0]}
            ]
        },
        {
            "id": 5,
            "name": "Sarah Connor",
            "email": "sarah.c@cyberdyne.edu",
            "enrollments": [
                {"subject": "OOPS", "cleared_count": 5, "scores": [75.0, 80.0, 85.0, 70.0, 75.0]},
                {"subject": "Database Systems", "cleared_count": 4, "scores": [85.0, 90.0, 75.0, 80.0]}
            ]
        },
        {
            "id": 6,
            "name": "Michael Chang",
            "email": "mchang@cs.stanford.edu",
            "enrollments": [
                {"subject": "Data Structures", "cleared_count": 9, "scores": [95.0, 90.0, 85.0, 90.0, 95.0, 85.0, 90.0, 85.0, 90.0]}
            ]
        },
        {
            "id": 7,
            "name": "Emma Watson",
            "email": "emma.w@academy.edu",
            "enrollments": [
                {"subject": "Database Systems", "cleared_count": 1, "scores": [70.0, 25.0]} # Scored 25% on SQL Joins (< 40%)
            ]
        },
        {
            "id": 8,
            "name": "Rahul Verma",
            "email": "rahul.v@polytechnic.edu",
            "enrollments": [
                {"subject": "OOPS", "cleared_count": 3, "scores": [70.0, 75.0, 80.0]},
                {"subject": "Data Structures", "cleared_count": 4, "scores": [80.0, 75.0, 85.0, 70.0]},
                {"subject": "Database Systems", "cleared_count": 2, "scores": [75.0, 80.0]}
            ]
        },
        {
            "id": 9,
            "name": "Sophia Rodriguez",
            "email": "sophia.r@techuniv.edu",
            "enrollments": [
                {"subject": "Data Structures", "cleared_count": 3, "scores": [75.0, 70.0, 80.0]}
            ]
        },
        {
            "id": 10,
            "name": "Liam Johnson",
            "email": "liam.j@college.edu",
            "enrollments": [
                {"subject": "Database Systems", "cleared_count": 0, "scores": []} # Just enrolled
            ]
        }
    ]

    with get_connection() as conn:
        cursor = conn.cursor()

        for s_info in demo_students:
            s_id = s_info["id"]
            roll = f"CS2024{s_id:02d}"
            branch = "Computer Science" if s_id % 2 == 1 else "Information Technology"
            # Upsert student with roll number and branch
            cursor.execute("""
                INSERT INTO student (student_id, name, email, roll_number, branch, role)
                VALUES (?, ?, ?, ?, ?, 'student')
                ON CONFLICT(student_id) DO UPDATE SET
                    roll_number = COALESCE(student.roll_number, excluded.roll_number),
                    branch = COALESCE(student.branch, excluded.branch),
                    role = 'student'
            """, (s_id, s_info["name"], s_info["email"], roll, branch))

            # Process subject enrollments
            for enroll in s_info.get("enrollments", []):
                subj_name = enroll["subject"]
                cursor.execute("SELECT subject_id FROM subject WHERE LOWER(name) = LOWER(?)", (subj_name,))
                s_row = cursor.fetchone()
                if not s_row:
                    continue
                subject_id = s_row["subject_id"]

                # Insert enrollment record
                cursor.execute("""
                    INSERT INTO student_subject_enrollment (student_id, subject_id, status)
                    VALUES (?, ?, 'Active')
                    ON CONFLICT(student_id, subject_id) DO UPDATE SET status = 'Active'
                """, (s_id, subject_id))

                # Fetch topics for this subject
                cursor.execute("SELECT topic_id, name FROM topic WHERE subject_id = ? ORDER BY display_order ASC", (subject_id,))
                topics = cursor.fetchall()

                scores = enroll.get("scores", [])
                for idx, sc in enumerate(scores):
                    if idx >= len(topics):
                        break
                    topic_id = topics[idx]["topic_id"]
                    t_name = topics[idx]["name"]

                    is_cleared = sc >= 70.0
                    status = "Mastered" if sc >= 85.0 else ("Cleared" if is_cleared else "Needs Review")
                    interval = 7 if sc >= 85.0 else (3 if is_cleared else 1)
                    next_rev = (datetime.utcnow() + timedelta(days=interval)).strftime("%Y-%m-%d %H:%M:%S")

                    mastered_val = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S") if is_cleared else None

                    # Upsert progress
                    cursor.execute("""
                        INSERT INTO learner_topic_progress (student_id, topic_id, score, status, last_reviewed, mastered_on)
                        VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP, ?)
                        ON CONFLICT(student_id, topic_id) DO UPDATE SET
                            score = excluded.score,
                            status = excluded.status,
                            last_reviewed = CURRENT_TIMESTAMP
                    """, (s_id, topic_id, sc, status, mastered_val))

                    # Insert revision record if not exists
                    cursor.execute(
                        "SELECT revision_id FROM revision_record WHERE student_id = ? AND topic_id = ?",
                        (s_id, topic_id)
                    )
                    if not cursor.fetchone():
                        cursor.execute("""
                            INSERT INTO revision_record (student_id, topic_id, score, current_interval_days, last_reviewed, next_review)
                            VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP, ?)
                        """, (s_id, topic_id, sc, interval, next_rev))

        conn.commit()


# Ensure tables, seed data, and demo cohort are initialized
init_db()
try:
    seed_admin_demo_cohort()
except Exception as e:
    print(f"Cohort seed notice: {e}")

