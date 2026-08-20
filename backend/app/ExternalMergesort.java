import java.io.*;
import java.util.*;
import java.nio.file.*;

public class ExternalMergesort {

    // Configuration
    private static final String INPUT_FILENAME = "large_dataset.txt";
    private static final String OUTPUT_FILENAME = "sorted_dataset.txt";
    private static final int TOTAL_INTEGERS = 1_000_000_000; // 1 Billion
    private static final int MIN_VAL = 1;
    private static final int MAX_VAL = 1_000_000_000;
    private static final int CHUNK_SIZE = 10_000_000; // Integers per chunk (~40-80MB RAM)

    public static void main(String[] args) {
        try {
            // 1) Generate Data
            File inputFile = new File(INPUT_FILENAME);
            if (!inputFile.exists()) {
                generateFile(inputFile, TOTAL_INTEGERS, MIN_VAL, MAX_VAL);
            } else {
                System.out.println("File '" + INPUT_FILENAME + "' already exists. Skipping generation.");
            }

            // 2) Sort Data (External Mergesort)
            System.out.println("\nStarting External Mergesort...");
            long startTime = System.currentTimeMillis();

            int filesCount = runExternalMergesort(inputFile, new File(OUTPUT_FILENAME));

            long endTime = System.currentTimeMillis();
            double durationSeconds = (endTime - startTime) / 1000.0;

            // 3 & 4) Report Results
            System.out.println("\n========================================");
            System.out.println("RESULTS");
            System.out.println("========================================");
            System.out.println("Total Integers Sorted  : " + String.format("%,d", TOTAL_INTEGERS));
            // Point 4: Write how many intermediate files created
            System.out.println("Intermediate Files     : " + filesCount); 
            // Point 3: Write the time it takes
            System.out.println("Sorting Time           : " + String.format("%.2f", durationSeconds) + " seconds (" + String.format("%.2f", durationSeconds / 60) + " minutes)");
            System.out.println("========================================");

        } catch (IOException e) {
            e.printStackTrace();
        }
    }

    /**
     * Point 1: Create a file with 1 billion randomly generated integers.
     */
    private static void generateFile(File file, int count, int min, int max) throws IOException {
        System.out.println("Generating " + String.format("%,d", count) + " random integers into '" + file.getName() + "'...");
        long start = System.currentTimeMillis();

        Random rand = new Random();
        try (BufferedWriter bw = new BufferedWriter(new FileWriter(file), 1024 * 1024)) { // 1MB Buffer
            for (int i = 0; i < count; i++) {
                // nextInt is exclusive on the upper bound, so we add 1 to match range [1, 1B]
                int randomNum = rand.nextInt(max) + min; 
                bw.write(Integer.toString(randomNum));
                bw.newLine();
            }
        }
        
        long time = System.currentTimeMillis() - start;
        System.out.println("Generation complete. Time taken: " + (time / 1000.0) + " seconds.");
    }

    /**
     * Point 2: Implement external mergesort.
     * Returns the number of intermediate files created.
     */
    private static int runExternalMergesort(File inputFile, File outputFile) throws IOException {
        // --- Phase 1: Split and Sort Chunks ---
        List<File> chunkFiles = new ArrayList<>();
        int[] buffer = new int[CHUNK_SIZE];
        int bufferIndex = 0;

        System.out.println("Phase 1: Reading input and creating sorted intermediate files...");
        
        try (BufferedReader br = new BufferedReader(new FileReader(inputFile), 1024 * 1024)) {
            String line;
            while ((line = br.readLine()) != null) {
                if (line.isEmpty()) continue;
                
                buffer[bufferIndex++] = Integer.parseInt(line);

                if (bufferIndex >= CHUNK_SIZE) {
                    chunkFiles.add(saveChunk(buffer, bufferIndex, chunkFiles.size() + 1));
                    bufferIndex = 0; // Reset buffer
                    System.out.println("  - Created intermediate file #" + chunkFiles.size());
                }
            }
            
            // Save remaining data
            if (bufferIndex > 0) {
                chunkFiles.add(saveChunk(buffer, bufferIndex, chunkFiles.size() + 1));
                System.out.println("  - Created intermediate file #" + chunkFiles.size());
            }
        }

        // --- Phase 2: Merge Chunks ---
        System.out.println("Phase 2: Merging " + chunkFiles.size() + " files into final output...");
        mergeChunks(chunkFiles, outputFile);

        // Cleanup
        System.out.println("Cleaning up intermediate files...");
        for (File f : chunkFiles) {
            f.delete();
        }

        return chunkFiles.size();
    }

    private static File saveChunk(int[] buffer, int length, int id) throws IOException {
        // Sort the chunk in memory
        Arrays.sort(buffer, 0, length);

        File tempFile = File.createTempFile("chunk_" + id + "_", ".txt");
        tempFile.deleteOnExit(); // Safety fallback

        try (BufferedWriter bw = new BufferedWriter(new FileWriter(tempFile), 1024 * 1024)) {
            for (int i = 0; i < length; i++) {
                bw.write(Integer.toString(buffer[i]));
                bw.newLine();
            }
        }
        return tempFile;
    }

    private static void mergeChunks(List<File> chunks, File outputFile) throws IOException {
        // PriorityQueue keeps track of the smallest number across all chunk files
        PriorityQueue<ChunkWrapper> queue = new PriorityQueue<>();

        // Open all chunk files and load their first number into the queue
        for (File chunk : chunks) {
            ChunkWrapper wrapper = new ChunkWrapper(chunk);
            if (!wrapper.isEmpty()) {
                queue.add(wrapper);
            }
        }

        try (BufferedWriter bw = new BufferedWriter(new FileWriter(outputFile), 1024 * 1024)) {
            while (!queue.isEmpty()) {
                ChunkWrapper smallest = queue.poll(); // Get wrapper with the smallest current number
                
                bw.write(Integer.toString(smallest.peek()));
                bw.newLine();

                // Advance the file pointer for that specific chunk
                smallest.pop(); 

                if (smallest.isEmpty()) {
                    smallest.close(); // Close file if done
                } else {
                    queue.add(smallest); // Re-add to queue with the new next number
                }
            }
        } finally {
            // Ensure all readers are closed
            for (ChunkWrapper cw : queue) {
                cw.close();
            }
        }
    }

    /**
     * Helper class to manage reading from a single chunk file.
     * It buffers input and tracks the "current" number for the PriorityQueue.
     */
    static class ChunkWrapper implements Comparable<ChunkWrapper>, Closeable {
        private BufferedReader reader;
        private String currentLine;
        private int currentValue;

        public ChunkWrapper(File file) throws IOException {
            this.reader = new BufferedReader(new FileReader(file), 64 * 1024); // 64KB Buffer per file
            reload();
        }

        private void reload() throws IOException {
            this.currentLine = this.reader.readLine();
            if (this.currentLine != null && !this.currentLine.isEmpty()) {
                this.currentValue = Integer.parseInt(this.currentLine.trim());
            } else {
                this.currentLine = null; // Mark as empty
            }
        }

        public boolean isEmpty() {
            return this.currentLine == null;
        }

        public int peek() {
            return this.currentValue;
        }

        public void pop() throws IOException {
            reload();
        }

        @Override
        public int compareTo(ChunkWrapper other) {
            return Integer.compare(this.currentValue, other.currentValue);
        }

        @Override
        public void close() throws IOException {
            this.reader.close();
        }
    }
}